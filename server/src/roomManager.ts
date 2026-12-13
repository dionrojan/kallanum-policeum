import crypto from 'node:crypto';
import {
  assignRolesToPlayers,
  buildLeaderboard,
  CharacterId,
  DEFAULT_GAME_SETTINGS,
  GamePhase,
  GameSettings,
  MAX_PLAYERS,
  MIN_PLAYERS,
  PublicPlayer,
  RoomStatePayload,
  RoundResult,
  sanitizeSettings,
  scoreRound,
} from '@kallan/shared';

export interface ServerPlayer {
  id: string;
  name: string;
  socketId: string;
  reconnectToken: string;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
  score: number;
  lastSeenAt: number;
}

export interface ServerRoom {
  code: string;
  phase: GamePhase;
  settings: GameSettings;
  players: ServerPlayer[];
  currentRound: number;
  assignments: Record<string, CharacterId>;
  kingPlayerId: string | null;
  policePlayerId: string | null;
  thiefPlayerId: string | null;
  kingCommanded: boolean;
  guessResolved: boolean;
  phaseEndsAt: number | null;
  lastRoundResult: RoundResult | null;
  roundHistory: RoundResult[];
  phaseTimer: NodeJS.Timeout | null;
  createdAt: number;
}

export interface RoomActionResult<T = void> {
  ok: boolean;
  error?: string;
  data?: T;
}

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const REVEAL_DURATION_MS = 6000;

export class RoomManager {
  private rooms = new Map<string, ServerRoom>();
  private socketToRoom = new Map<string, { roomCode: string; playerId: string }>();

  constructor(
    private readonly onRoomChanged: (room: ServerRoom) => void,
    private readonly onRoundScored?: (result: RoundResult) => void,
    private readonly onMatchFinished?: (room: ServerRoom) => void,
  ) {}

  getRoom(code: string): ServerRoom | undefined {
    return this.rooms.get(code.trim().toUpperCase());
  }

  getSocketContext(socketId: string): { roomCode: string; playerId: string } | undefined {
    return this.socketToRoom.get(socketId);
  }

  getActiveRoomCount(): number {
    return this.rooms.size;
  }

  createRoom(
    socketId: string,
    playerName: string,
    settingsInput?: Partial<GameSettings>,
  ): RoomActionResult<{ room: ServerRoom; player: ServerPlayer }> {
    const cleanName = this.sanitizeName(playerName);
    if (!cleanName) {
      return { ok: false, error: 'Please enter a valid nickname (2–20 characters).' };
    }

    // Leave any existing room first
    this.removeSocketFromCurrentRoom(socketId);

    const code = this.generateUniqueRoomCode();
    const player: ServerPlayer = {
      id: crypto.randomUUID(),
      name: cleanName,
      socketId,
      reconnectToken: crypto.randomUUID(),
      isHost: true,
      isReady: true,
      isConnected: true,
      score: 0,
      lastSeenAt: Date.now(),
    };

    const room: ServerRoom = {
      code,
      phase: 'lobby',
      settings: sanitizeSettings(settingsInput ?? DEFAULT_GAME_SETTINGS),
      players: [player],
      currentRound: 0,
      assignments: {},
      kingPlayerId: null,
      policePlayerId: null,
      thiefPlayerId: null,
      kingCommanded: false,
      guessResolved: false,
      phaseEndsAt: null,
      lastRoundResult: null,
      roundHistory: [],
      phaseTimer: null,
      createdAt: Date.now(),
    };

    this.rooms.set(code, room);
    this.socketToRoom.set(socketId, { roomCode: code, playerId: player.id });
    return { ok: true, data: { room, player } };
  }

  joinRoom(
    socketId: string,
    roomCodeInput: string,
    playerName: string,
    reconnectToken?: string,
  ): RoomActionResult<{ room: ServerRoom; player: ServerPlayer; reconnected: boolean }> {
    const code = roomCodeInput.trim().toUpperCase();
    const room = this.rooms.get(code);
    if (!room) {
      return { ok: false, error: `Room "${code}" was not found. Check the code and try again.` };
    }

    // Check reconnection first using token
    if (reconnectToken) {
      const existingByToken = room.players.find((p) => p.reconnectToken === reconnectToken);
      if (existingByToken) {
        this.socketToRoom.delete(existingByToken.socketId);
        existingByToken.socketId = socketId;
        existingByToken.isConnected = true;
        existingByToken.lastSeenAt = Date.now();
        this.socketToRoom.set(socketId, { roomCode: code, playerId: existingByToken.id });
        this.onRoomChanged(room);
        return { ok: true, data: { room, player: existingByToken, reconnected: true } };
      }
    }

    const cleanName = this.sanitizeName(playerName);
    if (!cleanName) {
      return { ok: false, error: 'Please enter a valid nickname (2–20 characters).' };
    }

    if (room.phase !== 'lobby') {
      return {
        ok: false,
        error: 'This match is already in progress. Only disconnected players can rejoin.',
      };
    }

    if (room.players.length >= MAX_PLAYERS) {
      return { ok: false, error: `Room is full (maximum ${MAX_PLAYERS} players).` };
    }

    const duplicateName = room.players.some(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase(),
    );
    if (duplicateName) {
      return {
        ok: false,
        error: `Nickname "${cleanName}" is already taken in this room. Choose another name.`,
      };
    }

    this.removeSocketFromCurrentRoom(socketId);

    const player: ServerPlayer = {
      id: crypto.randomUUID(),
      name: cleanName,
      socketId,
      reconnectToken: crypto.randomUUID(),
      isHost: false,
      isReady: false,
      isConnected: true,
      score: 0,
      lastSeenAt: Date.now(),
    };

    room.players.push(player);
    this.socketToRoom.set(socketId, { roomCode: code, playerId: player.id });
    this.onRoomChanged(room);
    return { ok: true, data: { room, player, reconnected: false } };
  }

  toggleReady(socketId: string): RoomActionResult {
    const ctx = this.socketToRoom.get(socketId);
    if (!ctx) return { ok: false, error: 'Not in a room.' };
    const room = this.rooms.get(ctx.roomCode);
    if (!room) return { ok: false, error: 'Room not found.' };
    if (room.phase !== 'lobby') return { ok: false, error: 'Game already started.' };

    const player = room.players.find((p) => p.id === ctx.playerId);
    if (!player) return { ok: false, error: 'Player not found.' };
    if (player.isHost) {
      player.isReady = true;
    } else {
      player.isReady = !player.isReady;
    }
    this.onRoomChanged(room);
    return { ok: true };
  }

  updateSettings(socketId: string, settingsInput: Partial<GameSettings>): RoomActionResult {
    const ctx = this.socketToRoom.get(socketId);
    if (!ctx) return { ok: false, error: 'Not in a room.' };
    const room = this.rooms.get(ctx.roomCode);
    if (!room) return { ok: false, error: 'Room not found.' };

    const requester = room.players.find((p) => p.id === ctx.playerId);
    if (!requester?.isHost) return { ok: false, error: 'Only the host can change settings.' };
    if (room.phase !== 'lobby') {
      return { ok: false, error: 'Settings can only be changed in the lobby.' };
    }

    room.settings = sanitizeSettings({
      ...room.settings,
      ...settingsInput,
      pointOverrides: {
        ...room.settings.pointOverrides,
        ...(settingsInput.pointOverrides ?? {}),
      },
    });
    this.onRoomChanged(room);
    return { ok: true };
  }

  kickPlayer(socketId: string, targetPlayerId: string): RoomActionResult<{ kickedSocketId: string }> {
    const ctx = this.socketToRoom.get(socketId);
    if (!ctx) return { ok: false, error: 'Not in a room.' };
    const room = this.rooms.get(ctx.roomCode);
    if (!room) return { ok: false, error: 'Room not found.' };

    const requester = room.players.find((p) => p.id === ctx.playerId);
    if (!requester?.isHost) return { ok: false, error: 'Only the host can remove players.' };
    if (requester.id === targetPlayerId) return { ok: false, error: 'Host cannot remove themselves.' };
    if (room.phase !== 'lobby') {
      return { ok: false, error: 'Players can only be removed while in the lobby.' };
    }

    const idx = room.players.findIndex((p) => p.id === targetPlayerId);
    if (idx === -1) return { ok: false, error: 'Target player not found.' };

    const [removed] = room.players.splice(idx, 1);
    this.socketToRoom.delete(removed.socketId);
    this.onRoomChanged(room);
    return { ok: true, data: { kickedSocketId: removed.socketId } };
  }

  leaveRoom(socketId: string): RoomActionResult {
    const ctx = this.socketToRoom.get(socketId);
    if (!ctx) return { ok: false, error: 'Not in a room.' };
    this.removePlayerFromRoom(ctx.roomCode, ctx.playerId, socketId);
    return { ok: true };
  }

  handleDisconnect(socketId: string): void {
    const ctx = this.socketToRoom.get(socketId);
    if (!ctx) return;
    const room = this.rooms.get(ctx.roomCode);
    if (!room) {
      this.socketToRoom.delete(socketId);
      return;
    }

    const player = room.players.find((p) => p.id === ctx.playerId);
    if (!player) {
      this.socketToRoom.delete(socketId);
      return;
    }

    player.isConnected = false;
    player.lastSeenAt = Date.now();
    this.socketToRoom.delete(socketId);

    // If all players disconnected, schedule cleanup if nobody rejoins, or notify remaining players
    const anyConnected = room.players.some((p) => p.isConnected);
    if (!anyConnected && room.phase === 'lobby') {
      this.destroyRoom(room.code);
      return;
    }

    // Reassign host if host disconnected in lobby and another connected player exists
    if (player.isHost && room.phase === 'lobby') {
      const nextHost = room.players.find((p) => p.isConnected && p.id !== player.id);
      if (nextHost) {
        player.isHost = false;
        nextHost.isHost = true;
        nextHost.isReady = true;
      }
    }

    this.onRoomChanged(room);
  }

  startGame(socketId: string): RoomActionResult {
    const ctx = this.socketToRoom.get(socketId);
    if (!ctx) return { ok: false, error: 'Not in a room.' };
    const room = this.rooms.get(ctx.roomCode);
    if (!room) return { ok: false, error: 'Room not found.' };

    const requester = room.players.find((p) => p.id === ctx.playerId);
    if (!requester?.isHost) return { ok: false, error: 'Only the host can start the game.' };
    if (room.phase !== 'lobby') return { ok: false, error: 'Game is already running.' };

    const connectedPlayers = room.players.filter((p) => p.isConnected);
    if (connectedPlayers.length < MIN_PLAYERS) {
      return {
        ok: false,
        error: `At least ${MIN_PLAYERS} connected players are required to start (4+ recommended).`,
      };
    }

    const unready = connectedPlayers.filter((p) => !p.isHost && !p.isReady);
    if (unready.length > 0) {
      return {
        ok: false,
        error: `Waiting for ${unready.map((p) => p.name).join(', ')} to mark ready.`,
      };
    }

    // Remove disconnected ghost players before starting
    room.players = connectedPlayers;
    for (const p of room.players) {
      p.score = 0;
    }
    room.currentRound = 0;
    room.roundHistory = [];
    room.lastRoundResult = null;

    this.beginNextRound(room);
    return { ok: true };
  }

  kingCommandPolice(socketId: string): RoomActionResult {
    const ctx = this.socketToRoom.get(socketId);
    if (!ctx) return { ok: false, error: 'Not in a room.' };
    const room = this.rooms.get(ctx.roomCode);
    if (!room) return { ok: false, error: 'Room not found.' };
    if (room.phase !== 'reveal') {
      return { ok: false, error: 'Not currently in character reveal phase.' };
    }
    if (ctx.playerId !== room.kingPlayerId) {
      return { ok: false, error: 'Only the King can command the Police.' };
    }

    this.enterGuessingPhase(room);
    return { ok: true };
  }

  submitGuess(socketId: string, targetPlayerId: string): RoomActionResult {
    const ctx = this.socketToRoom.get(socketId);
    if (!ctx) return { ok: false, error: 'Not in a room.' };
    const room = this.rooms.get(ctx.roomCode);
    if (!room) return { ok: false, error: 'Room not found.' };

    if (room.phase !== 'guessing' || room.guessResolved) {
      return { ok: false, error: 'Guessing is not active for this round.' };
    }

    if (ctx.playerId !== room.policePlayerId) {
      return { ok: false, error: 'Only the Police can accuse a suspect.' };
    }

    if (targetPlayerId === room.policePlayerId) {
      return { ok: false, error: 'Police cannot accuse themselves.' };
    }

    if (targetPlayerId === room.kingPlayerId) {
      return { ok: false, error: 'The King is already revealed and cannot be the Thief.' };
    }

    const targetExists = room.players.some((p) => p.id === targetPlayerId);
    if (!targetExists) {
      return { ok: false, error: 'Selected player is not in this room.' };
    }

    this.resolveRound(room, targetPlayerId, false);
    return { ok: true };
  }

  nextRoundOrFinish(socketId: string): RoomActionResult {
    const ctx = this.socketToRoom.get(socketId);
    if (!ctx) return { ok: false, error: 'Not in a room.' };
    const room = this.rooms.get(ctx.roomCode);
    if (!room) return { ok: false, error: 'Room not found.' };

    const requester = room.players.find((p) => p.id === ctx.playerId);
    if (!requester?.isHost) {
      return { ok: false, error: 'Only the host can advance to the next round.' };
    }
    if (room.phase !== 'round_result') {
      return { ok: false, error: 'Round is not finished yet.' };
    }

    if (room.currentRound >= room.settings.totalRounds) {
      room.phase = 'leaderboard';
      room.phaseEndsAt = null;
      this.onRoomChanged(room);
      this.onMatchFinished?.(room);
      return { ok: true };
    }

    this.beginNextRound(room);
    return { ok: true };
  }

  playAgain(socketId: string): RoomActionResult {
    const ctx = this.socketToRoom.get(socketId);
    if (!ctx) return { ok: false, error: 'Not in a room.' };
    const room = this.rooms.get(ctx.roomCode);
    if (!room) return { ok: false, error: 'Room not found.' };

    const requester = room.players.find((p) => p.id === ctx.playerId);
    if (!requester?.isHost) {
      return { ok: false, error: 'Only the host can reset the room for a new match.' };
    }

    this.clearTimer(room);
    room.phase = 'lobby';
    room.currentRound = 0;
    room.assignments = {};
    room.kingPlayerId = null;
    room.policePlayerId = null;
    room.thiefPlayerId = null;
    room.kingCommanded = false;
    room.guessResolved = false;
    room.phaseEndsAt = null;
    room.lastRoundResult = null;
    room.roundHistory = [];

    for (const p of room.players) {
      p.score = 0;
      p.isReady = p.isHost;
    }

    this.onRoomChanged(room);
    return { ok: true };
  }

  buildPayloadForPlayer(room: ServerRoom, viewerPlayerId: string): RoomStatePayload {
    const showAllRoles = room.phase === 'round_result' || room.phase === 'leaderboard';
    const revealKing =
      room.phase === 'reveal' ||
      room.phase === 'guessing' ||
      room.phase === 'round_result' ||
      room.phase === 'leaderboard';

    const players: PublicPlayer[] = room.players.map((p) => {
      let revealedCharacterId: CharacterId | null = null;
      if (showAllRoles) {
        revealedCharacterId = room.assignments[p.id] ?? null;
      } else if (revealKing && p.id === room.kingPlayerId) {
        revealedCharacterId = 'king';
      }

      return {
        id: p.id,
        name: p.name,
        isHost: p.isHost,
        isReady: p.isReady,
        isConnected: p.isConnected,
        score: p.score,
        revealedCharacterId,
      };
    });

    const myCharacterId =
      room.phase !== 'lobby' ? (room.assignments[viewerPlayerId] ?? null) : null;

    return {
      roomCode: room.code,
      phase: room.phase,
      settings: room.settings,
      players,
      currentRound: room.currentRound,
      totalRounds: room.settings.totalRounds,
      phaseEndsAt: room.phaseEndsAt,
      serverNow: Date.now(),
      kingPlayerId: room.kingPlayerId,
      myCharacterId,
      canGuess:
        room.phase === 'guessing' &&
        !room.guessResolved &&
        viewerPlayerId === room.policePlayerId,
      kingCommanded: room.kingCommanded,
      lastRoundResult: room.lastRoundResult,
      leaderboard:
        room.phase === 'leaderboard' || room.roundHistory.length > 0
          ? buildLeaderboard(room.players, room.roundHistory)
          : [],
      roundHistory: room.roundHistory,
    };
  }

  /** Exposed for automated testing to trigger timeout deterministically */
  forceRoundTimeout(roomCode: string): boolean {
    const room = this.rooms.get(roomCode);
    if (!room || room.phase !== 'guessing' || room.guessResolved) return false;
    this.resolveRound(room, null, true);
    return true;
  }

  private beginNextRound(room: ServerRoom): void {
    this.clearTimer(room);
    room.currentRound += 1;
    room.guessResolved = false;
    room.kingCommanded = false;
    room.lastRoundResult = null;

    const previousAssignments =
      Object.keys(room.assignments).length > 0 ? { ...room.assignments } : undefined;
    const assignments = assignRolesToPlayers(
      room.players.map((p) => p.id),
      room.settings.enabledExtraCharacters,
      { previousAssignments },
    );
    room.assignments = assignments;
    room.kingPlayerId = null;
    room.policePlayerId = null;
    room.thiefPlayerId = null;

    for (const p of room.players) {
      const role = assignments[p.id];
      if (role === 'king') room.kingPlayerId = p.id;
      if (role === 'police') room.policePlayerId = p.id;
      if (role === 'thief') room.thiefPlayerId = p.id;
    }

    room.phase = 'reveal';
    room.phaseEndsAt = Date.now() + REVEAL_DURATION_MS;
    room.phaseTimer = setTimeout(() => {
      if (room.phase === 'reveal') {
        this.enterGuessingPhase(room);
      }
    }, REVEAL_DURATION_MS);

    this.onRoomChanged(room);
  }

  private enterGuessingPhase(room: ServerRoom): void {
    this.clearTimer(room);
    room.phase = 'guessing';
    room.kingCommanded = true;
    const durationMs = room.settings.roundTimerSeconds * 1000;
    room.phaseEndsAt = Date.now() + durationMs;

    room.phaseTimer = setTimeout(() => {
      if (room.phase === 'guessing' && !room.guessResolved) {
        this.resolveRound(room, null, true);
      }
    }, durationMs);

    this.onRoomChanged(room);
  }

  private resolveRound(room: ServerRoom, guessedPlayerId: string | null, timedOut: boolean): void {
    if (room.guessResolved) return;
    room.guessResolved = true;
    this.clearTimer(room);

    const result = scoreRound({
      roundNumber: room.currentRound,
      players: room.players.map((p) => ({
        id: p.id,
        name: p.name,
        currentScore: p.score,
      })),
      assignments: room.assignments,
      guessedPlayerId,
      timedOut,
      settings: room.settings,
    });

    for (const outcome of result.outcomes) {
      const player = room.players.find((p) => p.id === outcome.playerId);
      if (player) {
        player.score = outcome.totalScore;
      }
    }

    room.lastRoundResult = result;
    room.roundHistory.push(result);
    room.phase = 'round_result';
    room.phaseEndsAt = null;

    this.onRoomChanged(room);
    this.onRoundScored?.(result);
  }

  private removeSocketFromCurrentRoom(socketId: string): void {
    const existing = this.socketToRoom.get(socketId);
    if (!existing) return;
    this.removePlayerFromRoom(existing.roomCode, existing.playerId, socketId);
  }

  private removePlayerFromRoom(roomCode: string, playerId: string, socketId: string): void {
    this.socketToRoom.delete(socketId);
    const room = this.rooms.get(roomCode);
    if (!room) return;

    const idx = room.players.findIndex((p) => p.id === playerId);
    if (idx === -1) return;

    const [removed] = room.players.splice(idx, 1);

    if (room.players.length === 0) {
      this.destroyRoom(roomCode);
      return;
    }

    if (removed.isHost) {
      const nextHost = room.players.find((p) => p.isConnected) ?? room.players[0];
      if (nextHost) {
        nextHost.isHost = true;
        nextHost.isReady = true;
      }
    }

    // If game is active and drops below minimum players, safely return to lobby
    if (room.phase !== 'lobby' && room.players.length < MIN_PLAYERS) {
      this.clearTimer(room);
      room.phase = 'lobby';
      room.phaseEndsAt = null;
      room.assignments = {};
      room.kingPlayerId = null;
      room.policePlayerId = null;
      room.thiefPlayerId = null;
      for (const p of room.players) {
        p.isReady = p.isHost;
      }
    }

    this.onRoomChanged(room);
  }

  private clearTimer(room: ServerRoom): void {
    if (room.phaseTimer) {
      clearTimeout(room.phaseTimer);
      room.phaseTimer = null;
    }
  }

  destroyRoom(roomCode: string): void {
    const room = this.rooms.get(roomCode);
    if (!room) return;
    this.clearTimer(room);
    for (const p of room.players) {
      this.socketToRoom.delete(p.socketId);
    }
    this.rooms.delete(roomCode);
  }

  private generateUniqueRoomCode(): string {
    for (let attempt = 0; attempt < 50; attempt++) {
      let code = '';
      for (let i = 0; i < 6; i++) {
        code += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    return crypto.randomBytes(3).toString('hex').toUpperCase();
  }

  private sanitizeName(name: string): string | null {
    const cleaned = name.trim().replace(/\s+/g, ' ');
    if (cleaned.length < 2 || cleaned.length > 20) return null;
    return cleaned;
  }
}
