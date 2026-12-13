import { io, Socket } from 'socket.io-client';
import { GameSettings, RoomStatePayload } from '@kallan/shared';

export const SERVER_URL =
  import.meta.env.VITE_SERVER_URL?.trim() || 'http://localhost:3001';

const SESSION_KEY = 'kp_mp_session_v1';

export interface SavedSession {
  roomCode: string;
  playerId: string;
  playerName: string;
  reconnectToken: string;
}

export function loadSavedSession(): SavedSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as SavedSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: SavedSession): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

class SocketService {
  private socket: Socket | null = null;

  getSocket(): Socket {
    if (!this.socket) {
      this.socket = io(SERVER_URL, {
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
        timeout: 6000,
      });
    }
    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  emitAck<T = Record<string, unknown>>(
    event: string,
    payload?: unknown,
  ): Promise<{ ok: boolean; error?: string } & T> {
    return new Promise((resolve) => {
      const sock = this.getSocket();
      if (!sock.connected) {
        resolve({
          ok: false,
          error: `Cannot reach multiplayer server at ${SERVER_URL}. Start the backend server or verify VITE_SERVER_URL.`,
        } as { ok: boolean; error?: string } & T);
        return;
      }

      let settled = false;
      const timer = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve({
            ok: false,
            error: 'Server took too long to respond. Please try again.',
          } as { ok: boolean; error?: string } & T);
        }
      }, 6000);

      sock.emit(event, payload, (res: { ok: boolean; error?: string } & T) => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timer);
          resolve(res);
        }
      });
    });
  }

  createRoom(playerName: string, settings?: Partial<GameSettings>) {
    return this.emitAck<{
      roomCode: string;
      playerId: string;
      reconnectToken: string;
      roomState: RoomStatePayload;
    }>('create_room', { playerName, settings });
  }

  joinRoom(roomCode: string, playerName: string, reconnectToken?: string) {
    return this.emitAck<{
      roomCode: string;
      playerId: string;
      reconnectToken: string;
      reconnected?: boolean;
      roomState: RoomStatePayload;
    }>('join_room', { roomCode, playerName, reconnectToken });
  }
}

export const socketService = new SocketService();
