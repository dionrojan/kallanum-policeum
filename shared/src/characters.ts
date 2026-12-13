import { CharacterDefinition, CharacterId, GameSettings } from './types.js';

export const CORE_CHARACTERS: CharacterDefinition[] = [
  {
    id: 'king',
    name: 'King',
    malayalamName: 'രാജാവ് (Raja)',
    subtitle: 'Sovereign of the Court',
    defaultPoints: 1000,
    isCore: true,
    priority: 1,
    color: '#D97706',
    accentColor: '#FDE68A',
    badgeText: 'RAJA',
    description: 'Revealed first each round. Commands the Police to catch the Thief.',
  },
  {
    id: 'police',
    name: 'Police',
    malayalamName: 'പോലീസ് (Police)',
    subtitle: 'Keeper of Justice',
    defaultPoints: 200,
    isCore: true,
    priority: 2,
    color: '#2563EB',
    accentColor: '#93C5FD',
    badgeText: 'POLICE',
    description: 'Must identify the hidden Thief before the timer runs out or forfeit points to the Thief.',
  },
  {
    id: 'thief',
    name: 'Thief',
    malayalamName: 'കള്ളൻ (Kallan)',
    subtitle: 'Shadow Trickster',
    defaultPoints: 0,
    isCore: true,
    priority: 3,
    color: '#DC2626',
    accentColor: '#FCA5A5',
    badgeText: 'KALLAN',
    description: 'Stays hidden in plain sight. Steals the Police’s points if the Police fails or runs out of time.',
  },
  {
    id: 'queen',
    name: 'Queen',
    malayalamName: 'റാണി (Rani)',
    subtitle: 'Royal Consort',
    defaultPoints: 800,
    isCore: true,
    priority: 4,
    color: '#DB2777',
    accentColor: '#FBCFE8',
    badgeText: 'RANI',
    description: 'Commands high royal prestige and steady points every round.',
  },
  {
    id: 'minister',
    name: 'Minister',
    malayalamName: 'മന്ത്രി (Manthri)',
    subtitle: 'Chief Strategist',
    defaultPoints: 600,
    isCore: true,
    priority: 5,
    color: '#059669',
    accentColor: '#A7F3D0',
    badgeText: 'MANTHRI',
    description: 'Wise counselor of the kingdom holding substantial court rank.',
  },
  {
    id: 'soldier',
    name: 'Soldier',
    malayalamName: 'ശിപായി (Sipayi)',
    subtitle: 'Palace Sentinel',
    defaultPoints: 400,
    isCore: true,
    priority: 6,
    color: '#B45309',
    accentColor: '#FCD34D',
    badgeText: 'SIPAYI',
    description: 'Steadfast defender of the palace walls.',
  },
];

export const EXTRA_CHARACTERS: CharacterDefinition[] = [
  {
    id: 'commander',
    name: 'Commander',
    malayalamName: 'സേനാപതി (Senapathi)',
    subtitle: 'Supreme General',
    defaultPoints: 700,
    isCore: false,
    priority: 7,
    color: '#4F46E5',
    accentColor: '#C7D2FE',
    badgeText: 'COMMANDER',
    description: 'Leads the royal regiments into battle with tactical precision.',
  },
  {
    id: 'royal_advisor',
    name: 'Royal Advisor',
    malayalamName: 'രാജഗുരു (Rajaguru)',
    subtitle: 'Court Sage',
    defaultPoints: 500,
    isCore: false,
    priority: 8,
    color: '#7C3AED',
    accentColor: '#DDD6FE',
    badgeText: 'ADVISOR',
    description: 'Ancient scholar guiding royal decrees from the shadows of wisdom.',
  },
  {
    id: 'guard',
    name: 'Guard',
    malayalamName: 'കാവൽക്കാരൻ (Guard)',
    subtitle: 'Gate Warden',
    defaultPoints: 350,
    isCore: false,
    priority: 9,
    color: '#475569',
    accentColor: '#CBD5E1',
    badgeText: 'GUARD',
    description: 'Watches the palace treasury gates day and night.',
  },
  {
    id: 'archer',
    name: 'Archer',
    malayalamName: 'വില്ലാളി (Archer)',
    subtitle: 'Eagle-Eyed Marksman',
    defaultPoints: 300,
    isCore: false,
    priority: 10,
    color: '#15803D',
    accentColor: '#BBF7D0',
    badgeText: 'ARCHER',
    description: 'Never misses a target from the palace ramparts.',
  },
  {
    id: 'messenger',
    name: 'Messenger',
    malayalamName: 'ദൂതൻ (Messenger)',
    subtitle: 'Swift Courier',
    defaultPoints: 250,
    isCore: false,
    priority: 11,
    color: '#0891B2',
    accentColor: '#A5F3FC',
    badgeText: 'MESSENGER',
    description: 'Carries sealed dispatches across the kingdom at dawn.',
  },
  {
    id: 'spy',
    name: 'Spy',
    malayalamName: 'ചാരൻ (Spy)',
    subtitle: 'Whisper Agent',
    defaultPoints: 150,
    isCore: false,
    priority: 12,
    color: '#6D28D9',
    accentColor: '#E9D5FF',
    badgeText: 'SPY',
    description: 'Collects secret intelligence — easily mistaken for the Thief!',
  },
];

export const ALL_CHARACTERS: CharacterDefinition[] = [
  ...CORE_CHARACTERS,
  ...EXTRA_CHARACTERS,
];

export const CHARACTER_MAP: Record<CharacterId, CharacterDefinition> = ALL_CHARACTERS.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<CharacterId, CharacterDefinition>,
);

export const DEFAULT_EXTRA_CHARACTER_IDS: CharacterId[] = EXTRA_CHARACTERS.map((c) => c.id);

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  totalRounds: 5,
  roundTimerSeconds: 30,
  pointOverrides: {},
  enabledExtraCharacters: [...DEFAULT_EXTRA_CHARACTER_IDS],
};

export const MIN_PLAYERS = 3;
export const RECOMMENDED_MIN_PLAYERS = 4;
export const MAX_PLAYERS = 12;

export function getCharacterPoints(
  characterId: CharacterId,
  settings?: Pick<GameSettings, 'pointOverrides'>,
): number {
  const override = settings?.pointOverrides?.[characterId];
  if (typeof override === 'number' && Number.isFinite(override) && override >= 0) {
    return Math.round(override);
  }
  return CHARACTER_MAP[characterId].defaultPoints;
}

/**
 * Automatically selects character roles matching `playerCount`.
 * Always guarantees King, Police, and Thief are present, then fills with Queen, Minister, Soldier,
 * followed by enabled extra characters in priority order.
 */
export function selectCharactersForPlayerCount(
  playerCount: number,
  enabledExtraCharacters: CharacterId[] = DEFAULT_EXTRA_CHARACTER_IDS,
): CharacterId[] {
  const clampedCount = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, playerCount));

  // Core order: King, Police, Thief are mandatory (3), then Queen, Minister, Soldier (up to 6)
  const coreOrder: CharacterId[] = ['king', 'police', 'thief', 'queen', 'minister', 'soldier'];

  const enabledExtrasSet = new Set(enabledExtraCharacters);
  const orderedExtras = EXTRA_CHARACTERS.filter((c) => enabledExtrasSet.has(c.id))
    .sort((a, b) => a.priority - b.priority)
    .map((c) => c.id);

  // Fallback if user disabled extras but has >6 players: append remaining extras in priority order
  const fallbackExtras = EXTRA_CHARACTERS.filter((c) => !enabledExtrasSet.has(c.id))
    .sort((a, b) => a.priority - b.priority)
    .map((c) => c.id);

  const fullPool: CharacterId[] = [...coreOrder, ...orderedExtras, ...fallbackExtras];
  return fullPool.slice(0, clampedCount);
}

/**
 * Cryptographically unbiased random integer in [0, maxExclusive).
 */
function secureRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
    let rand = 0;
    do {
      cryptoObj.getRandomValues(buf);
      rand = buf[0];
    } while (rand >= limit);
    return rand % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

/**
 * Fisher-Yates shuffle returning a new array using secure randomness.
 */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface AssignRolesOptions {
  previousAssignments?: Record<string, CharacterId>;
  /** Optional player ID (e.g. human in solo mode) that should strongly avoid getting the same role twice in a row */
  priorityPlayerId?: string;
}

export function assignRolesToPlayers(
  playerIds: readonly string[],
  enabledExtraCharacters: CharacterId[] = DEFAULT_EXTRA_CHARACTER_IDS,
  options?: AssignRolesOptions,
): Record<string, CharacterId> {
  const roles = selectCharactersForPlayerCount(playerIds.length, enabledExtraCharacters);
  const prev = options?.previousAssignments;
  const priorityId = options?.priorityPlayerId;

  let bestAssignments: Record<string, CharacterId> = {};
  let bestScore = Infinity;

  // Try up to 16 random shuffles and pick one that avoids repeating roles back-to-back,
  // especially preventing the same player from getting Thief or the exact same role repeatedly.
  const attempts = prev && playerIds.length >= 4 ? 16 : 1;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const shuffledPlayers = shuffleArray(playerIds);
    const shuffledRoles = shuffleArray(roles);
    const candidate: Record<string, CharacterId> = {};
    shuffledPlayers.forEach((playerId, index) => {
      candidate[playerId] = shuffledRoles[index];
    });

    if (!prev) {
      return candidate;
    }

    let penalty = 0;
    for (const pid of playerIds) {
      if (prev[pid] && candidate[pid] === prev[pid]) {
        penalty += pid === priorityId ? 10 : 2;
        if (candidate[pid] === 'thief') {
          penalty += 8;
        }
      }
    }

    if (penalty === 0) {
      return candidate;
    }
    if (penalty < bestScore) {
      bestScore = penalty;
      bestAssignments = candidate;
    }
  }

  return bestAssignments;
}
