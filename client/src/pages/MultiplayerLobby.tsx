import React from 'react';
import { motion } from 'framer-motion';
import {
  CHARACTER_MAP,
  GameSettings,
  MIN_PLAYERS,
  RoomStatePayload,
  selectCharactersForPlayerCount,
} from '@kallan/shared';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  Link2,
  LogOut,
  Play,
  Plus,
  UserCheck,
  UserX,
  Users,
  WifiOff,
  AlertTriangle,
} from 'lucide-react';
import { SettingsPanel } from '../components/SettingsPanel';
import { Tilt3D } from '../components/Tilt3D';
import { SERVER_URL } from '../services/socket';

interface MultiplayerLobbyProps {
  roomState: RoomStatePayload | null;
  myPlayerId: string | null;
  backendConnected: boolean;
  initialRoomCode?: string;
  errorMessage: string | null;
  onClearError: () => void;
  onBackHome: () => void;
  onCreateRoom: (playerName: string) => Promise<void>;
  onJoinRoom: (roomCode: string, playerName: string) => Promise<void>;
  onToggleReady: () => void;
  onUpdateSettings: (settings: GameSettings) => void;
  onKickPlayer: (targetPlayerId: string) => void;
  onLeaveRoom: () => void;
  onStartGame: () => void;
}

export const MultiplayerLobby: React.FC<MultiplayerLobbyProps> = ({
  roomState,
  myPlayerId,
  backendConnected,
  initialRoomCode = '',
  errorMessage,
  onClearError,
  onBackHome,
  onCreateRoom,
  onJoinRoom,
  onToggleReady,
  onUpdateSettings,
  onKickPlayer,
  onLeaveRoom,
  onStartGame,
}) => {
  const [nickname, setNickname] = React.useState(() => {
    try {
      return localStorage.getItem('kp_mp_nickname') || '';
    } catch {
      return '';
    }
  });
  const [roomCodeInput, setRoomCodeInput] = React.useState(initialRoomCode);
  const [modeTab, setModeTab] = React.useState<'join' | 'create'>(
    initialRoomCode ? 'join' : 'create',
  );
  const [busy, setBusy] = React.useState(false);
  const [copiedType, setCopiedType] = React.useState<'code' | 'link' | null>(null);
  const [showSettings, setShowSettings] = React.useState(false);

  React.useEffect(() => {
    if (initialRoomCode) {
      setRoomCodeInput(initialRoomCode);
      setModeTab('join');
    }
  }, [initialRoomCode]);

  const persistName = (name: string) => {
    try {
      localStorage.setItem('kp_mp_nickname', name);
    } catch {
      // ignore
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    onClearError();
    persistName(nickname);
    setBusy(true);
    try {
      await onCreateRoom(nickname);
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    onClearError();
    persistName(nickname);
    setBusy(true);
    try {
      await onJoinRoom(roomCodeInput.trim().toUpperCase(), nickname);
    } finally {
      setBusy(false);
    }
  };

  const copyText = async (text: string, type: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 1800);
    } catch {
      // ignore
    }
  };

  // Entry view
  if (!roomState) {
    return (
      <div className="relative z-10 max-w-xl mx-auto px-4 py-8">
        <button
          onClick={onBackHome}
          className="flex items-center gap-2 text-sm text-slate-300 hover:text-white mb-5 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        {!backendConnected && (
          <div className="mb-5 p-4 rounded-2xl bg-rose-500/15 border border-rose-400/35 flex items-start gap-3 text-rose-100">
            <WifiOff className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm space-y-1">
              <div className="font-bold">Connecting / Server Offline</div>
              <p className="text-rose-200/85">
                Trying to reach{' '}
                <code className="px-1.5 py-0.5 rounded bg-black/30">{SERVER_URL}</code>.
                If hosted on Render free tier, wait ~30 seconds for wake-up, or play{' '}
                <strong>Quick Play Solo</strong> offline.
              </p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="mb-5 p-4 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-between gap-3 text-amber-100 text-sm">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button onClick={onClearError} className="text-xs underline">
              Dismiss
            </button>
          </div>
        )}

        <Tilt3D intensity={5} glareOpacity={0.14} scaleOnHover={1}>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6"
          >
            <div>
              <h1 className="font-display text-2xl font-bold text-amber-300">
                Online Multiplayer
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Play with 3 to 12 friends using a private room code.
              </p>
            </div>

            <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-950/80 border border-white/10">
              <button
                type="button"
                onClick={() => setModeTab('create')}
                className={`py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition ${
                  modeTab === 'create'
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>Create Room</span>
              </button>
              <button
                type="button"
                onClick={() => setModeTab('join')}
                className={`py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition ${
                  modeTab === 'join'
                    ? 'bg-indigo-500 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Join Room</span>
              </button>
            </div>

            <form
              onSubmit={modeTab === 'create' ? handleCreate : handleJoin}
              className="space-y-4"
            >
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Your Nickname
                </span>
                <input
                  type="text"
                  maxLength={20}
                  required
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g. Karthik"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/15 text-white font-semibold focus:outline-none focus:border-amber-400"
                />
              </label>

              {modeTab === 'join' && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Room Code
                  </span>
                  <input
                    type="text"
                    maxLength={8}
                    required
                    value={roomCodeInput}
                    onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                    placeholder="Enter 6-letter code"
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/15 text-amber-300 font-mono text-lg font-bold tracking-[0.2em] uppercase focus:outline-none focus:border-indigo-400"
                  />
                </label>
              )}

              <button
                type="submit"
                disabled={
                  busy ||
                  !backendConnected ||
                  nickname.trim().length < 2 ||
                  (modeTab === 'join' && roomCodeInput.trim().length < 4)
                }
                className={`w-full py-4 rounded-2xl font-extrabold text-sm transition disabled:opacity-45 disabled:cursor-not-allowed ${
                  modeTab === 'create'
                    ? 'btn-3d-gold text-slate-950'
                    : 'btn-3d-indigo text-white'
                }`}
              >
                {busy
                  ? 'Connecting...'
                  : modeTab === 'create'
                    ? 'Create Room & Get Code'
                    : 'Join Room'}
              </button>
            </form>
          </motion.div>
        </Tilt3D>
      </div>
    );
  }

  // Active Room Lobby
  const me = roomState.players.find((p) => p.id === myPlayerId);
  const isHost = Boolean(me?.isHost);
  const connectedCount = roomState.players.filter((p) => p.isConnected).length;
  const allNonHostsReady = roomState.players
    .filter((p) => p.isConnected && !p.isHost)
    .every((p) => p.isReady);
  const canStart = isHost && connectedCount >= MIN_PLAYERS && allNonHostsReady;
  const activeDeck = selectCharactersForPlayerCount(
    Math.max(MIN_PLAYERS, roomState.players.length),
    roomState.settings.enabledExtraCharacters,
  );
  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?room=${roomState.roomCode}`
      : roomState.roomCode;

  return (
    <div className="relative z-10 max-w-4xl mx-auto px-4 py-8 space-y-5">
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-400/40 flex items-center justify-between text-rose-100 text-sm">
          <span>{errorMessage}</span>
          <button onClick={onClearError} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {/* 3D Room Code & Invite Header */}
      <Tilt3D intensity={3} glareOpacity={0.12} scaleOnHover={1}>
        <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
              Share Room Code or Link
            </div>
            <div className="flex flex-wrap items-center gap-2.5 mt-1">
              <span className="font-mono text-3xl font-black tracking-[0.2em] text-amber-300 drop-shadow">
                {roomState.roomCode}
              </span>
              <button
                onClick={() => void copyText(roomState.roomCode, 'code')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition"
              >
                {copiedType === 'code' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedType === 'code' ? 'Copied' : 'Code'}</span>
              </button>
              <button
                onClick={() => void copyText(inviteUrl, 'link')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400/30 text-xs font-bold text-indigo-100 transition"
              >
                {copiedType === 'link' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Link2 className="w-3.5 h-3.5" />
                )}
                <span>{copiedType === 'link' ? 'Link Copied' : 'Invite Link'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isHost && (
              <button
                onClick={onToggleReady}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition ${
                  me?.isReady
                    ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-200'
                    : 'btn-3d-gold text-slate-950'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                <span>{me?.isReady ? 'Ready ✓' : 'Mark Ready'}</span>
              </button>
            )}

            {isHost && (
              <button
                onClick={onStartGame}
                disabled={!canStart}
                className="btn-3d-gold flex items-center gap-2 px-6 py-3 rounded-xl text-slate-950 font-extrabold text-sm disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Match</span>
              </button>
            )}

            <button
              onClick={onLeaveRoom}
              className="flex items-center gap-1.5 px-4 py-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-200 text-sm font-semibold transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Leave</span>
            </button>
          </div>
        </div>
      </Tilt3D>

      {/* Player Roster */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-300" />
            <span>Players ({roomState.players.length}/12)</span>
          </h2>
          <span className="text-xs text-slate-400">
            {roomState.settings.totalRounds} Rounds • {roomState.settings.roundTimerSeconds}s Timer
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {roomState.players.map((p) => (
            <Tilt3D
              key={p.id}
              intensity={7}
              glareOpacity={0.14}
              scaleOnHover={1.015}
              className="flex items-center justify-between p-3.5 rounded-2xl chit-surface border border-white/10"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    p.isConnected ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-slate-500'
                  }`}
                />
                <span className="font-bold text-white truncate">
                  {p.name} {p.id === myPlayerId ? '(You)' : ''}
                </span>
                {p.isHost && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold">
                    <Crown className="w-3 h-3" /> Host
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    p.isHost || p.isReady
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-700/70 text-slate-300'
                  }`}
                >
                  {p.isHost ? 'Host' : p.isReady ? 'Ready' : 'Waiting'}
                </span>

                {isHost && p.id !== myPlayerId && (
                  <button
                    onClick={() => onKickPlayer(p.id)}
                    title={`Remove ${p.name}`}
                    className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 transition"
                  >
                    <UserX className="w-4 h-4" />
                  </button>
                )}
              </div>
            </Tilt3D>
          ))}
        </div>

        {!canStart && isHost && (
          <p className="text-xs text-amber-200/85 bg-amber-500/10 border border-amber-400/25 rounded-xl p-3">
            {connectedCount < MIN_PLAYERS
              ? `Need at least ${MIN_PLAYERS - connectedCount} more player(s) to start (4+ recommended).`
              : 'Waiting for all joined players to click "Mark Ready".'}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-semibold text-slate-400 mr-1">
            Active Roles:
          </span>
          {activeDeck.map((id) => (
            <span
              key={id}
              className="px-2 py-0.5 rounded-md bg-white/5 text-[11px] font-medium text-amber-200/90"
            >
              {CHARACTER_MAP[id].name}
            </span>
          ))}
        </div>
      </div>

      {/* Collapsible Settings Drawer */}
      <div className="glass-panel rounded-3xl p-5">
        <button
          type="button"
          onClick={() => setShowSettings((v) => !v)}
          className="w-full flex items-center justify-between text-sm font-bold text-slate-200 hover:text-amber-300 transition"
        >
          <span>
            {isHost
              ? 'Match Settings (Rounds, Timer & Custom Points)'
              : 'View Match Settings'}
          </span>
          {showSettings ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {showSettings && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <SettingsPanel
              settings={roomState.settings}
              onChange={onUpdateSettings}
              readOnly={!isHost}
              playerCount={roomState.players.length}
            />
          </div>
        )}
      </div>
    </div>
  );
};
