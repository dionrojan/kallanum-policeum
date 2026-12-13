export type CharacterId =
  | 'king'
  | 'queen'
  | 'minister'
  | 'soldier'
  | 'police'
  | 'thief'
  | 'commander'
  | 'guard'
  | 'spy'
  | 'messenger'
  | 'royal_advisor'
  | 'archer';

export interface CharacterDefinition {
  id: CharacterId;
  name: string;
  malayalamName: string;
  subtitle: string;
  defaultPoints: number;
  isCore: boolean;
  priority: number; // Lower = included earlier as player count increases
  color: string;
  accentColor: string;
  badgeText: string;
  description: string;
}

export type PointOverrides = Partial<Record<CharacterId, number>>;

export interface GameSettings {
  totalRounds: number;
  roundTimerSeconds: number;
  pointOverrides: PointOverrides;
  enabledExtraCharacters: CharacterId[];
}

export type GamePhase =
  | 'lobby'
  | 'reveal'
  | 'guessing'
  | 'round_result'
  | 'leaderboard';

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export interface PublicPlayer {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
  isAI?: boolean;
  score: number;
  /** Only populated once the King is publicly revealed or round ends */
  revealedCharacterId?: CharacterId | null;
}

export interface RoundPlayerOutcome {
  playerId: string;
  playerName: string;
  characterId: CharacterId;
  pointsAwarded: number;
  totalScore: number;
  wasGuessedAsThief: boolean;
}

export interface RoundResult {
  roundNumber: number;
  kingPlayerId: string;
  policePlayerId: string;
  thiefPlayerId: string;
  guessedPlayerId: string | null;
  timedOut: boolean;
  policeSucceeded: boolean;
  outcomes: RoundPlayerOutcome[];
}

export interface LeaderboardEntry {
  rank: number;
  playerId: string;
  playerName: string;
  totalScore: number;
  winsAsPolice: number;
  escapesAsThief: number;
  isAI?: boolean;
}

export interface RoomStatePayload {
  roomCode: string;
  phase: GamePhase;
  settings: GameSettings;
  players: PublicPlayer[];
  currentRound: number;
  totalRounds: number;
  phaseEndsAt: number | null;
  serverNow: number;
  kingPlayerId: string | null;
  /** Private character for the receiving player only during reveal/guessing */
  myCharacterId: CharacterId | null;
  /** True only when receiving player is Police during guessing */
  canGuess: boolean;
  /** Publicly visible whether King has issued the command */
  kingCommanded: boolean;
  lastRoundResult: RoundResult | null;
  leaderboard: LeaderboardEntry[];
  roundHistory: RoundResult[];
}
