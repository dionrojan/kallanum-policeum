import test from 'node:test';
import assert from 'node:assert/strict';
import { AddressInfo } from 'node:net';
import { io as createClient, Socket } from 'socket.io-client';
import {
  assignRolesToPlayers,
  buildLeaderboard,
  DEFAULT_GAME_SETTINGS,
  scoreRound,
  selectCharactersForPlayerCount,
} from '@kallan/shared';
import { RoomManager } from '../src/roomManager.js';
import { createAppServer } from '../src/index.js';

test('selectCharactersForPlayerCount scales from 3 to 12 players with mandatory roles', () => {
  for (let count = 3; count <= 12; count++) {
    const roles = selectCharactersForPlayerCount(count);
    assert.equal(roles.length, count);
    assert.ok(roles.includes('king'));
    assert.ok(roles.includes('police'));
    assert.ok(roles.includes('thief'));
    assert.equal(new Set(roles).size, count);
  }
});

test('assignRolesToPlayers assigns unique roles to every player', () => {
  const ids = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'];
  const assigned = assignRolesToPlayers(ids);
  assert.equal(Object.keys(assigned).length, 8);
  assert.equal(new Set(Object.values(assigned)).size, 8);
});

test('assignRolesToPlayers deals varied roles across rounds and avoids repeating priority player role back-to-back', () => {
  const ids = ['human-1', 'ai-1', 'ai-2', 'ai-3', 'ai-4', 'ai-5'];
  let prev: Record<string, ReturnType<typeof selectCharactersForPlayerCount>[number]> | undefined;
  const seenHumanRoles = new Set<string>();

  for (let round = 0; round < 30; round++) {
    const next = assignRolesToPlayers(ids, undefined, {
      previousAssignments: prev,
      priorityPlayerId: 'human-1',
    });
    if (prev) {
      assert.notEqual(next['human-1'], prev['human-1']);
    }
    seenHumanRoles.add(next['human-1']);
    prev = next;
  }

  // Over 30 rounds with 6 roles, human should experience at least 4 distinct roles
  assert.ok(seenHumanRoles.size >= 4);
});

test('scoreRound awards full points when Police correctly catches Thief', () => {
  const players = [
    { id: '1', name: 'A', currentScore: 0 },
    { id: '2', name: 'B', currentScore: 0 },
    { id: '3', name: 'C', currentScore: 0 },
    { id: '4', name: 'D', currentScore: 0 },
    { id: '5', name: 'E', currentScore: 0 },
    { id: '6', name: 'F', currentScore: 0 },
  ];
  const assignments = {
    '1': 'king',
    '2': 'queen',
    '3': 'minister',
    '4': 'soldier',
    '5': 'police',
    '6': 'thief',
  } as const;

  const result = scoreRound({
    roundNumber: 1,
    players,
    assignments: { ...assignments },
    guessedPlayerId: '6',
    timedOut: false,
    settings: DEFAULT_GAME_SETTINGS,
  });

  assert.equal(result.policeSucceeded, true);
  const byId = Object.fromEntries(result.outcomes.map((o) => [o.playerId, o]));
  assert.equal(byId['1'].pointsAwarded, 1000);
  assert.equal(byId['2'].pointsAwarded, 800);
  assert.equal(byId['3'].pointsAwarded, 600);
  assert.equal(byId['4'].pointsAwarded, 400);
  assert.equal(byId['5'].pointsAwarded, 200);
  assert.equal(byId['6'].pointsAwarded, 0);
});

test('scoreRound gives Thief Police points (200) and Police 0 on wrong guess or timeout', () => {
  const players = [
    { id: '1', name: 'A', currentScore: 100 },
    { id: '2', name: 'B', currentScore: 100 },
    { id: '3', name: 'C', currentScore: 100 },
    { id: '4', name: 'D', currentScore: 100 },
  ];
  const assignments = {
    '1': 'king',
    '2': 'queen',
    '3': 'police',
    '4': 'thief',
  } as const;

  const wrongGuess = scoreRound({
    roundNumber: 1,
    players,
    assignments: { ...assignments },
    guessedPlayerId: '2',
    timedOut: false,
    settings: DEFAULT_GAME_SETTINGS,
  });

  assert.equal(wrongGuess.policeSucceeded, false);
  const wrongById = Object.fromEntries(wrongGuess.outcomes.map((o) => [o.playerId, o]));
  assert.equal(wrongById['1'].pointsAwarded, 1000);
  assert.equal(wrongById['2'].pointsAwarded, 800);
  assert.equal(wrongById['3'].pointsAwarded, 0);
  assert.equal(wrongById['4'].pointsAwarded, 200);
  assert.equal(wrongById['4'].totalScore, 300);

  const timeoutResult = scoreRound({
    roundNumber: 2,
    players,
    assignments: { ...assignments },
    guessedPlayerId: null,
    timedOut: true,
    settings: {
      ...DEFAULT_GAME_SETTINGS,
      pointOverrides: { police: 350 },
    },
  });

  assert.equal(timeoutResult.policeSucceeded, false);
  const timeoutById = Object.fromEntries(timeoutResult.outcomes.map((o) => [o.playerId, o]));
  assert.equal(timeoutById['3'].pointsAwarded, 0);
  assert.equal(timeoutById['4'].pointsAwarded, 350);
});

test('RoomManager handles room lifecycle, secrecy, guessing, timeout, reconnection, and leaderboard', () => {
  const manager = new RoomManager(() => {});

  const created = manager.createRoom('s1', 'HostUser', { totalRounds: 2, roundTimerSeconds: 30 });
  assert.equal(created.ok, true);
  const code = created.data!.room.code;

  const j2 = manager.joinRoom('s2', code, 'Player2');
  const j3 = manager.joinRoom('s3', code, 'Player3');
  const j4 = manager.joinRoom('s4', code, 'Player4');
  assert.ok(j2.ok && j3.ok && j4.ok);

  // Host cannot start until players mark ready
  const earlyStart = manager.startGame('s1');
  assert.equal(earlyStart.ok, false);

  manager.toggleReady('s2');
  manager.toggleReady('s3');
  manager.toggleReady('s4');

  const started = manager.startGame('s1');
  assert.equal(started.ok, true);

  const room = manager.getRoom(code)!;
  assert.equal(room.phase, 'reveal');

  // Verify role secrecy: non-King roles must NEVER leak to other players
  for (const viewer of room.players) {
    const payload = manager.buildPayloadForPlayer(room, viewer.id);
    assert.equal(payload.myCharacterId, room.assignments[viewer.id]);
    for (const p of payload.players) {
      if (p.id === room.kingPlayerId) {
        assert.equal(p.revealedCharacterId, 'king');
      } else {
        assert.equal(p.revealedCharacterId, null);
      }
    }
  }

  // Advance to guessing phase via King
  const kingPlayer = room.players.find((p) => p.id === room.kingPlayerId)!;
  assert.equal(manager.kingCommandPolice(kingPlayer.socketId).ok, true);
  assert.equal(room.phase, 'guessing');

  // Non-police cannot guess
  assert.equal(manager.submitGuess(kingPlayer.socketId, room.thiefPlayerId!).ok, false);

  // Police guesses Thief
  const policePlayer = room.players.find((p) => p.id === room.policePlayerId)!;
  assert.equal(manager.submitGuess(policePlayer.socketId, room.thiefPlayerId!).ok, true);
  assert.equal(room.phase, 'round_result');
  assert.equal(room.lastRoundResult?.policeSucceeded, true);

  // Prevent multiple guesses in the same round
  assert.equal(manager.submitGuess(policePlayer.socketId, room.thiefPlayerId!).ok, false);

  // Advance to round 2 and test timer expiry
  assert.equal(manager.nextRoundOrFinish('s1').ok, true);
  assert.equal(room.currentRound, 2);
  const king2 = room.players.find((p) => p.id === room.kingPlayerId)!;
  manager.kingCommandPolice(king2.socketId);
  assert.equal(manager.forceRoundTimeout(code), true);
  assert.equal(room.phase, 'round_result');
  assert.equal(room.lastRoundResult?.timedOut, true);
  assert.equal(room.lastRoundResult?.policeSucceeded, false);

  // Test disconnect & reconnect mid-game
  manager.handleDisconnect('s2');
  const p2 = room.players.find((p) => p.id === j2.data!.player.id)!;
  assert.equal(p2.isConnected, false);
  const rejoined = manager.joinRoom('s2-new', code, 'Player2', p2.reconnectToken);
  assert.equal(rejoined.ok, true);
  assert.equal(rejoined.data?.reconnected, true);
  assert.equal(p2.isConnected, true);

  // Advance to leaderboard
  assert.equal(manager.nextRoundOrFinish('s1').ok, true);
  assert.equal(room.phase, 'leaderboard');
  const lb = buildLeaderboard(room.players, room.roundHistory);
  assert.equal(lb.length, 4);
  assert.equal(lb[0].rank, 1);

  manager.destroyRoom(code);
});

test('Live Socket.IO multiplayer flow works end-to-end', async () => {
  const { httpServer, io } = createAppServer();
  await new Promise<void>((resolve) => httpServer.listen(0, resolve));
  const port = (httpServer.address() as AddressInfo).port;
  const url = `http://localhost:${port}`;

  const c1: Socket = createClient(url, { transports: ['websocket'] });
  const c2: Socket = createClient(url, { transports: ['websocket'] });
  const c3: Socket = createClient(url, { transports: ['websocket'] });
  const c4: Socket = createClient(url, { transports: ['websocket'] });

  const waitConnect = (s: Socket) =>
    new Promise<void>((resolve) => (s.connected ? resolve() : s.once('connect', () => resolve())));

  await Promise.all([waitConnect(c1), waitConnect(c2), waitConnect(c3), waitConnect(c4)]);

  const emitAsync = <T>(s: Socket, event: string, data?: unknown) =>
    new Promise<T>((resolve) => s.emit(event, data, (res: T) => resolve(res)));

  const created = await emitAsync<{ ok: boolean; roomCode: string; playerId: string }>(
    c1,
    'create_room',
    {
      playerName: 'Asha',
      settings: { totalRounds: 1, roundTimerSeconds: 30 },
    },
  );
  assert.equal(created.ok, true);
  const code = created.roomCode;

  const j2 = await emitAsync<{ ok: boolean; playerId: string }>(c2, 'join_room', {
    roomCode: code,
    playerName: 'Binu',
  });
  const j3 = await emitAsync<{ ok: boolean; playerId: string }>(c3, 'join_room', {
    roomCode: code,
    playerName: 'Chitra',
  });
  const j4 = await emitAsync<{ ok: boolean; playerId: string }>(c4, 'join_room', {
    roomCode: code,
    playerName: 'Deepak',
  });

  const socketToPlayerId = new Map<Socket, string>([
    [c1, created.playerId],
    [c2, j2.playerId],
    [c3, j3.playerId],
    [c4, j4.playerId],
  ]);

  await Promise.all([
    emitAsync(c2, 'toggle_ready'),
    emitAsync(c3, 'toggle_ready'),
    emitAsync(c4, 'toggle_ready'),
  ]);

  const states = new Map<
    Socket,
    {
      phase: string;
      myCharacterId: string;
      kingPlayerId: string;
      lastRoundResult: { policeSucceeded: boolean; thiefPlayerId: string } | null;
      leaderboard: Array<{ rank: number; totalScore: number }>;
    }
  >();
  const sockets = [c1, c2, c3, c4];
  for (const s of sockets) {
    s.on('room_state', (st) => states.set(s, st));
  }

  const startRes = await emitAsync<{ ok: boolean }>(c1, 'start_game');
  assert.equal(startRes.ok, true);

  await new Promise((r) => setTimeout(r, 120));

  const kingSocket = sockets.find((s) => states.get(s)?.myCharacterId === 'king')!;
  const policeSocket = sockets.find((s) => states.get(s)?.myCharacterId === 'police')!;
  const thiefSocket = sockets.find((s) => states.get(s)?.myCharacterId === 'thief')!;
  assert.ok(kingSocket && policeSocket && thiefSocket);

  await emitAsync(kingSocket, 'king_command');
  await new Promise((r) => setTimeout(r, 80));

  const thiefId = socketToPlayerId.get(thiefSocket)!;
  const guessRes = await emitAsync<{ ok: boolean }>(policeSocket, 'submit_guess', {
    targetPlayerId: thiefId,
  });
  assert.equal(guessRes.ok, true);
  await new Promise((r) => setTimeout(r, 80));

  const resultState = states.get(c1)!;
  assert.equal(resultState.phase, 'round_result');
  assert.equal(resultState.lastRoundResult?.policeSucceeded, true);
  assert.equal(resultState.lastRoundResult?.thiefPlayerId, thiefId);

  const nextRes = await emitAsync<{ ok: boolean }>(c1, 'next_round');
  assert.equal(nextRes.ok, true);
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(states.get(c1)!.phase, 'leaderboard');
  assert.equal(states.get(c1)!.leaderboard.length, 4);

  sockets.forEach((s) => s.disconnect());
  await new Promise<void>((resolve) => io.close(() => resolve()));
});
