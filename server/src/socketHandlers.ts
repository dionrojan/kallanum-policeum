import { Server, Socket } from 'socket.io';
import { buildLeaderboard, GameSettings } from '@kallan/shared';
import { RoomManager, ServerRoom } from './roomManager.js';
import { StatsStore } from './statsStore.js';

type AckCallback = (res: { ok: boolean; error?: string; [key: string]: unknown }) => void;

export function registerSocketHandlers(io: Server, statsStore: StatsStore): RoomManager {
  const broadcastRoomState = (room: ServerRoom) => {
    for (const player of room.players) {
      if (!player.isConnected) continue;
      const payload = roomManager.buildPayloadForPlayer(room, player.id);
      io.to(player.socketId).emit('room_state', payload);
    }
  };

  const roomManager = new RoomManager(
    broadcastRoomState,
    (result) => {
      void statsStore.recordRoundOutcome(result.policeSucceeded);
    },
    (room) => {
      const lb = buildLeaderboard(room.players, room.roundHistory);
      void statsStore.recordMatchCompleted(
        lb.map((entry) => ({
          name: entry.playerName,
          totalScore: entry.totalScore,
          rank: entry.rank,
        })),
      );
    },
  );

  io.on('connection', (socket: Socket) => {
    socket.on(
      'create_room',
      (
        payload: { playerName: string; settings?: Partial<GameSettings> },
        ack?: AckCallback,
      ) => {
        const res = roomManager.createRoom(
          socket.id,
          payload?.playerName ?? '',
          payload?.settings,
        );
        if (!res.ok || !res.data) {
          ack?.({ ok: false, error: res.error ?? 'Failed to create room.' });
          return;
        }
        const { room, player } = res.data;
        const roomState = roomManager.buildPayloadForPlayer(room, player.id);
        socket.emit('room_state', roomState);
        ack?.({
          ok: true,
          roomCode: room.code,
          playerId: player.id,
          reconnectToken: player.reconnectToken,
          roomState,
        });
      },
    );

    socket.on(
      'join_room',
      (
        payload: { roomCode: string; playerName: string; reconnectToken?: string },
        ack?: AckCallback,
      ) => {
        const res = roomManager.joinRoom(
          socket.id,
          payload?.roomCode ?? '',
          payload?.playerName ?? '',
          payload?.reconnectToken,
        );
        if (!res.ok || !res.data) {
          ack?.({ ok: false, error: res.error ?? 'Failed to join room.' });
          return;
        }
        const { room, player, reconnected } = res.data;
        const roomState = roomManager.buildPayloadForPlayer(room, player.id);
        ack?.({
          ok: true,
          roomCode: room.code,
          playerId: player.id,
          reconnectToken: player.reconnectToken,
          reconnected,
          roomState,
        });
      },
    );

    socket.on('toggle_ready', (_payload: unknown, ack?: AckCallback) => {
      const res = roomManager.toggleReady(socket.id);
      ack?.(res.ok ? { ok: true } : { ok: false, error: res.error });
    });

    socket.on('update_settings', (payload: Partial<GameSettings>, ack?: AckCallback) => {
      const res = roomManager.updateSettings(socket.id, payload ?? {});
      ack?.(res.ok ? { ok: true } : { ok: false, error: res.error });
    });

    socket.on('kick_player', (payload: { targetPlayerId: string }, ack?: AckCallback) => {
      const res = roomManager.kickPlayer(socket.id, payload?.targetPlayerId ?? '');
      if (!res.ok) {
        ack?.({ ok: false, error: res.error });
        return;
      }
      if (res.data?.kickedSocketId) {
        io.to(res.data.kickedSocketId).emit('kicked', {
          reason: 'You were removed from the room by the host.',
        });
      }
      ack?.({ ok: true });
    });

    socket.on('leave_room', (_payload: unknown, ack?: AckCallback) => {
      const res = roomManager.leaveRoom(socket.id);
      ack?.(res.ok ? { ok: true } : { ok: false, error: res.error });
    });

    socket.on('start_game', (_payload: unknown, ack?: AckCallback) => {
      const res = roomManager.startGame(socket.id);
      ack?.(res.ok ? { ok: true } : { ok: false, error: res.error });
    });

    socket.on('king_command', (_payload: unknown, ack?: AckCallback) => {
      const res = roomManager.kingCommandPolice(socket.id);
      ack?.(res.ok ? { ok: true } : { ok: false, error: res.error });
    });

    socket.on('submit_guess', (payload: { targetPlayerId: string }, ack?: AckCallback) => {
      const res = roomManager.submitGuess(socket.id, payload?.targetPlayerId ?? '');
      ack?.(res.ok ? { ok: true } : { ok: false, error: res.error });
    });

    socket.on('next_round', (_payload: unknown, ack?: AckCallback) => {
      const res = roomManager.nextRoundOrFinish(socket.id);
      ack?.(res.ok ? { ok: true } : { ok: false, error: res.error });
    });

    socket.on('play_again', (_payload: unknown, ack?: AckCallback) => {
      const res = roomManager.playAgain(socket.id);
      ack?.(res.ok ? { ok: true } : { ok: false, error: res.error });
    });

    socket.on('disconnect', () => {
      roomManager.handleDisconnect(socket.id);
    });
  });

  return roomManager;
}
