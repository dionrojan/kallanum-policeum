import {
  AIDifficulty,
  assignRolesToPlayers,
  buildLeaderboard,
  CharacterId,
  DEFAULT_GAME_SETTINGS,
  GamePhase,
  GameSettings,
  PublicPlayer,
  RoomStatePayload,
  RoundResult,
  sanitizeSettings,
  scoreRound,
} from '@kallan/shared';

const AI_NAMES = [
  'Arjun',
  'Meera',
  'Karthik',
  'Ananya',
  'Dev',
  'Lakshmi',
  'Rohan',
  'Nila',
  'Siddharth',
  'Kavya',
  'Vivek',
  'Diya',
];

export interface SinglePlayerPrefs {
  playerName: string;
  playerCount: number;
  difficulty: AIDifficulty;
  settings: GameSettings;
}

export interface SinglePlayerCareerStats {
  matchesPlayed: number;
  matchesWon: number;
  bestScore: number;
  totalPointsEarned: number;
}

const PREFS_KEY = 'kp_single_prefs_v1';
const STATS_KEY = 'kp_single_stats_v1';

export function loadSinglePlayerPrefs(): SinglePlayerPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SinglePlayerPrefs>;
      return {
        playerName: parsed.playerName || 'Player 1',
        playerCount: Math.max(4, Math.min(12, parsed.playerCount || 6)),
        difficulty: parsed.difficulty || 'medium',
        settings: sanitizeSettings(parsed.settings || DEFAULT_GAME_SETTINGS),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    playerName: 'Player 1',
    playerCount: 6,
    difficulty: 'medium',
    settings: { ...DEFAULT_GAME_SETTINGS },
  };
}

export function saveSinglePlayerPrefs(prefs: SinglePlayerPrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function loadSinglePlayerStats(): SinglePlayerCareerStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) {
      return JSON.parse(raw) as SinglePlayerCareerStats;
    }
  } catch {
    // ignore
  }
  return {
    matchesPlayed: 0,
    matchesWon: 0,
    bestScore: 0,
    totalPointsEarned: 0,
  };
}

function recordSinglePlayerMatch(humanWon: boolean, humanScore: number): void {
  const prev = loadSinglePlayerStats();
  const next: SinglePlayerCareerStats = {
    matchesPlayed: prev.matchesPlayed + 1,
    matchesWon: prev.matchesWon + (humanWon ? 1 : 0),
    bestScore: Math.max(prev.bestScore, humanScore),
    totalPointsEarned: prev.totalPointsEarned + humanScore,
  };
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

interface InternalPlayer {
  id: string;
  name: string;
  isAI: boolean;
  score: number;
}

export class SinglePlayerController {
  public readonly humanPlayerId = 'human-1';
  private players: InternalPlayer[] = [];
  private settings: GameSettings;
  private difficulty: AIDifficulty;
  private phase: GamePhase = 'reveal';
  private currentRound = 0;
  private assignments: Record<string, CharacterId> = {};
  private kingPlayerId: string | null = null;
  private policePlayerId: string | null = null;
  private thiefPlayerId: string | null = null;
  private kingCommanded = false;
  private guessResolved = false;
  private phaseEndsAt: number | null = null;
  private lastRoundResult: RoundResult | null = null;
  private roundHistory: RoundResult[] = [];
  private timers: number[] = [];
  private onUpdate: (state: RoomStatePayload) => void;

  constructor(
    playerName: string,
    playerCount: number,
    difficulty: AIDifficulty,
    settings: GameSettings,
    onUpdate: (state: RoomStatePayload) => void,
  ) {
    this.settings = sanitizeSettings(settings);
    this.difficulty = difficulty;
    this.onUpdate = onUpdate;

    const cleanName = playerName.trim() || 'Player 1';
    const clampedCount = Math.max(3, Math.min(12, playerCount));
    const shuffledAINames = [...AI_NAMES]
      .filter((n) => n.toLowerCase() !== cleanName.toLowerCase())
      .sort(() => Math.random() - 0.5);

    this.players = [
      { id: this.humanPlayerId, name: cleanName, isAI: false, score: 0 },
      ...Array.from({ length: clampedCount - 1 }, (_, i) => ({
        id: `ai-${i + 1}`,
        name: shuffledAINames[i] || `Bot ${i + 1}`,
        isAI: true,
        score: 0,
      })),
    ];

    this.startNextRound();
  }

  public dispose(): void {
    for (const id of this.timers) {
      window.clearTimeout(id);
    }
    this.timers = [];
  }

  public kingCommandPolice(): void {
    if (this.phase !== 'reveal') return;
    this.enterGuessingPhase();
  }

  public submitHumanGuess(targetPlayerId: string): void {
    if (this.phase !== 'guessing' || this.guessResolved) return;
    if (this.policePlayerId !== this.humanPlayerId) return;
    if (targetPlayerId === this.humanPlayerId || targetPlayerId === this.kingPlayerId) return;
    this.resolveRound(targetPlayerId, false);
  }

  public nextRoundOrFinish(): void {
    if (this.phase !== 'round_result') return;
    if (this.currentRound >= this.settings.totalRounds) {
      this.phase = 'leaderboard';
      this.phaseEndsAt = null;
      const lb = buildLeaderboard(this.players, this.roundHistory);
      const humanEntry = lb.find((e) => e.playerId === this.humanPlayerId);
      if (humanEntry) {
        recordSinglePlayerMatch(humanEntry.rank === 1, humanEntry.totalScore);
      }
      this.emit();
      return;
    }
    this.startNextRound();
  }

  public restartMatch(): void {
    this.dispose();
    this.currentRound = 0;
    this.roundHistory = [];
    this.lastRoundResult = null;
    for (const p of this.players) {
      p.score = 0;
    }
    this.startNextRound();
  }

  private startNextRound(): void {
    this.dispose();
    this.currentRound += 1;
    this.guessResolved = false;
    this.kingCommanded = false;
    this.lastRoundResult = null;

    let previousAssignments: Record<string, CharacterId> | undefined =
      Object.keys(this.assignments).length > 0 ? { ...this.assignments } : undefined;
    if (!previousAssignments) {
      try {
        const lastRole = localStorage.getItem('kp_last_solo_role') as CharacterId | null;
        if (lastRole) {
          previousAssignments = { [this.humanPlayerId]: lastRole };
        }
      } catch {
        // ignore
      }
    }

    this.assignments = assignRolesToPlayers(
      this.players.map((p) => p.id),
      this.settings.enabledExtraCharacters,
      {
        previousAssignments,
        priorityPlayerId: this.humanPlayerId,
      },
    );

    try {
      const myRole = this.assignments[this.humanPlayerId];
      if (myRole) localStorage.setItem('kp_last_solo_role', myRole);
    } catch {
      // ignore
    }

    this.kingPlayerId = null;
    this.policePlayerId = null;
    this.thiefPlayerId = null;
    for (const p of this.players) {
      const role = this.assignments[p.id];
      if (role === 'king') this.kingPlayerId = p.id;
      if (role === 'police') this.policePlayerId = p.id;
      if (role === 'thief') this.thiefPlayerId = p.id;
    }

    this.phase = 'reveal';
    const revealDurationMs = this.kingPlayerId === this.humanPlayerId ? 9000 : 4800;
    this.phaseEndsAt = Date.now() + revealDurationMs;
    this.emit();

    const t = window.setTimeout(() => {
      if (this.phase === 'reveal') {
        this.enterGuessingPhase();
      }
    }, revealDurationMs);
    this.timers.push(t);
  }

  private enterGuessingPhase(): void {
    this.dispose();
    this.phase = 'guessing';
    this.kingCommanded = true;
    const durationMs = this.settings.roundTimerSeconds * 1000;
    this.phaseEndsAt = Date.now() + durationMs;
    this.emit();

    const timeoutId = window.setTimeout(() => {
      if (this.phase === 'guessing' && !this.guessResolved) {
        this.resolveRound(null, true);
      }
    }, durationMs);
    this.timers.push(timeoutId);

    if (this.policePlayerId && this.policePlayerId !== this.humanPlayerId) {
      const thinkDelayMs = this.computeAIDelayMs(durationMs);
      const aiTimer = window.setTimeout(() => {
        if (this.phase === 'guessing' && !this.guessResolved) {
          const targetId = this.pickAISuspect();
          this.resolveRound(targetId, false);
        }
      }, thinkDelayMs);
      this.timers.push(aiTimer);
    }
  }

  private computeAIDelayMs(roundDurationMs: number): number {
    const maxSafe = Math.max(2000, roundDurationMs - 1500);
    let min = 2500;
    let max = 5200;
    if (this.difficulty === 'easy') {
      min = 3200;
      max = 6500;
    } else if (this.difficulty === 'hard') {
      min = 2000;
      max = 4000;
    }
    const raw = min + Math.random() * (max - min);
    return Math.min(maxSafe, Math.round(raw));
  }

  private pickAISuspect(): string {
    const suspects = this.players
      .filter((p) => p.id !== this.kingPlayerId && p.id !== this.policePlayerId)
      .map((p) => p.id);

    if (suspects.length === 0) return '';
    if (!this.thiefPlayerId || !suspects.includes(this.thiefPlayerId)) {
      return suspects[Math.floor(Math.random() * suspects.length)];
    }

    const otherSuspects = suspects.filter((id) => id !== this.thiefPlayerId);
    if (otherSuspects.length === 0) return this.thiefPlayerId;

    if (this.difficulty === 'easy') {
      return suspects[Math.floor(Math.random() * suspects.length)];
    }

    const accuracy = this.difficulty === 'hard' ? 0.72 : 0.45;
    if (Math.random() < accuracy) {
      return this.thiefPlayerId;
    }
    return otherSuspects[Math.floor(Math.random() * otherSuspects.length)];
  }

  private resolveRound(guessedPlayerId: string | null, timedOut: boolean): void {
    if (this.guessResolved) return;
    this.guessResolved = true;
    this.dispose();

    const result = scoreRound({
      roundNumber: this.currentRound,
      players: this.players.map((p) => ({
        id: p.id,
        name: p.name,
        currentScore: p.score,
      })),
      assignments: this.assignments,
      guessedPlayerId,
      timedOut,
      settings: this.settings,
    });

    for (const outcome of result.outcomes) {
      const p = this.players.find((pl) => pl.id === outcome.playerId);
      if (p) p.score = outcome.totalScore;
    }

    this.lastRoundResult = result;
    this.roundHistory.push(result);
    this.phase = 'round_result';
    this.phaseEndsAt = null;
    this.emit();
  }

  private emit(): void {
    const showAll = this.phase === 'round_result' || this.phase === 'leaderboard';
    const players: PublicPlayer[] = this.players.map((p) => ({
      id: p.id,
      name: p.name,
      isHost: p.id === this.humanPlayerId,
      isReady: true,
      isConnected: true,
      isAI: p.isAI,
      score: p.score,
      revealedCharacterId: showAll
        ? this.assignments[p.id] ?? null
        : p.id === this.kingPlayerId
          ? 'king'
          : null,
    }));

    this.onUpdate({
      roomCode: 'SOLO',
      phase: this.phase,
      settings: this.settings,
      players,
      currentRound: this.currentRound,
      totalRounds: this.settings.totalRounds,
      phaseEndsAt: this.phaseEndsAt,
      serverNow: Date.now(),
      kingPlayerId: this.kingPlayerId,
      myCharacterId: this.assignments[this.humanPlayerId] ?? null,
      canGuess:
        this.phase === 'guessing' &&
        !this.guessResolved &&
        this.policePlayerId === this.humanPlayerId,
      kingCommanded: this.kingCommanded,
      lastRoundResult: this.lastRoundResult,
      leaderboard: buildLeaderboard(this.players, this.roundHistory),
      roundHistory: this.roundHistory,
    });
  }
}
