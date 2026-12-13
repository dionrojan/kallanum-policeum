import { getCharacterPoints } from './characters.js';
import {
  CharacterId,
  GameSettings,
  LeaderboardEntry,
  RoundPlayerOutcome,
  RoundResult,
} from './types.js';

export interface ScoreRoundInput {
  roundNumber: number;
  players: Array<{ id: string; name: string; currentScore: number }>;
  assignments: Record<string, CharacterId>;
  guessedPlayerId: string | null;
  timedOut: boolean;
  settings: GameSettings;
}

/**
 * Authoritative round scoring logic shared between multiplayer server and single-player engine.
 *
 * Rules:
 * - If Police correctly identifies the Thief before timer expires:
 *   Every player receives their character's configured points.
 * - If Police fails (wrong guess OR timer expires):
 *   Police receives 0 points.
 *   Thief receives Police's points (default 200).
 *   All other players receive their normal character points.
 */
export function scoreRound(input: ScoreRoundInput): RoundResult {
  const { roundNumber, players, assignments, guessedPlayerId, timedOut, settings } = input;

  let kingPlayerId = '';
  let policePlayerId = '';
  let thiefPlayerId = '';

  for (const player of players) {
    const role = assignments[player.id];
    if (role === 'king') kingPlayerId = player.id;
    if (role === 'police') policePlayerId = player.id;
    if (role === 'thief') thiefPlayerId = player.id;
  }

  const policeSucceeded =
    !timedOut && guessedPlayerId !== null && guessedPlayerId === thiefPlayerId;

  const policeConfiguredPoints = getCharacterPoints('police', settings);

  const outcomes: RoundPlayerOutcome[] = players.map((player) => {
    const characterId = assignments[player.id];
    let pointsAwarded = getCharacterPoints(characterId, settings);

    if (!policeSucceeded) {
      if (characterId === 'police') {
        pointsAwarded = 0;
      } else if (characterId === 'thief') {
        pointsAwarded = policeConfiguredPoints;
      }
    }

    return {
      playerId: player.id,
      playerName: player.name,
      characterId,
      pointsAwarded,
      totalScore: player.currentScore + pointsAwarded,
      wasGuessedAsThief: guessedPlayerId === player.id,
    };
  });

  // Sort outcomes by points awarded descending for nice display
  outcomes.sort((a, b) => b.pointsAwarded - a.pointsAwarded);

  return {
    roundNumber,
    kingPlayerId,
    policePlayerId,
    thiefPlayerId,
    guessedPlayerId,
    timedOut,
    policeSucceeded,
    outcomes,
  };
}

export function buildLeaderboard(
  players: Array<{ id: string; name: string; score: number; isAI?: boolean }>,
  roundHistory: RoundResult[],
): LeaderboardEntry[] {
  const winsAsPoliceMap: Record<string, number> = {};
  const escapesAsThiefMap: Record<string, number> = {};

  for (const round of roundHistory) {
    if (round.policeSucceeded) {
      winsAsPoliceMap[round.policePlayerId] = (winsAsPoliceMap[round.policePlayerId] || 0) + 1;
    } else {
      escapesAsThiefMap[round.thiefPlayerId] = (escapesAsThiefMap[round.thiefPlayerId] || 0) + 1;
    }
  }

  const sorted = [...players].sort((a, b) => b.score - a.score);

  let currentRank = 1;
  return sorted.map((player, idx) => {
    if (idx > 0 && player.score < sorted[idx - 1].score) {
      currentRank = idx + 1;
    }
    return {
      rank: currentRank,
      playerId: player.id,
      playerName: player.name,
      totalScore: player.score,
      winsAsPolice: winsAsPoliceMap[player.id] || 0,
      escapesAsThief: escapesAsThiefMap[player.id] || 0,
      isAI: player.isAI,
    };
  });
}

export function sanitizeSettings(input: Partial<GameSettings>): GameSettings {
  const totalRounds = clampInt(input.totalRounds ?? 5, 1, 20);
  const roundTimerSeconds = clampInt(input.roundTimerSeconds ?? 30, 10, 120);

  const validExtraIds = new Set<CharacterId>([
    'commander',
    'guard',
    'spy',
    'messenger',
    'royal_advisor',
    'archer',
  ]);
  const enabledExtraCharacters: CharacterId[] = Array.isArray(input.enabledExtraCharacters)
    ? input.enabledExtraCharacters.filter((id): id is CharacterId => validExtraIds.has(id))
    : ['commander', 'guard', 'spy', 'messenger', 'royal_advisor', 'archer'];

  const pointOverrides: Partial<Record<CharacterId, number>> = {};
  if (input.pointOverrides && typeof input.pointOverrides === 'object') {
    const validAllIds = new Set<CharacterId>([
      'king',
      'queen',
      'minister',
      'soldier',
      'police',
      'thief',
      'commander',
      'guard',
      'spy',
      'messenger',
      'royal_advisor',
      'archer',
    ]);
    for (const [k, v] of Object.entries(input.pointOverrides)) {
      if (validAllIds.has(k as CharacterId) && typeof v === 'number' && Number.isFinite(v)) {
        pointOverrides[k as CharacterId] = Math.max(0, Math.min(10000, Math.round(v)));
      }
    }
  }

  return {
    totalRounds,
    roundTimerSeconds,
    pointOverrides,
    enabledExtraCharacters,
  };
}

function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}
