import React from 'react';
import { AIDifficulty, GameSettings, RoomStatePayload } from '@kallan/shared';
import { Navbar } from './components/Navbar';
import { InteractiveStage } from './components/InteractiveStage';
import { RulesModal } from './components/RulesModal';
import { LandingPage } from './pages/LandingPage';
import { SinglePlayerSetup } from './pages/SinglePlayerSetup';
import { MultiplayerLobby } from './pages/MultiplayerLobby';
import { CharacterReveal } from './pages/CharacterReveal';
import { GameplayScreen } from './pages/GameplayScreen';
import { ResultsScreen } from './pages/ResultsScreen';
import { LeaderboardScreen } from './pages/LeaderboardScreen';
import {
  loadSinglePlayerPrefs,
  SinglePlayerController,
} from './engine/singlePlayerEngine';
import { soundFX } from './engine/soundEffects';
import {
  clearSession,
  loadSavedSession,
  saveSession,
  socketService,
} from './services/socket';

type AppView = 'landing' | 'single_setup' | 'single_game' | 'multiplayer';

function readRoomCodeFromUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room')?.trim().toUpperCase() || '';
    return /^[A-Z0-9]{4,8}$/.test(code) ? code : '';
  } catch {
    return '';
  }
}

export function App() {
  const initialUrlRoom = React.useMemo(() => readRoomCodeFromUrl(), []);
  const [view, setView] = React.useState<AppView>(
    initialUrlRoom ? 'multiplayer' : 'landing',
  );
  const [guideOpen, setGuideOpen] = React.useState(false);
  const [muted, setMuted] = React.useState(() => soundFX.muted);

  // Multiplayer state
  const [backendConnected, setBackendConnected] = React.useState(false);
  const [mpRoomState, setMpRoomState] = React.useState<RoomStatePayload | null>(null);
  const [mpPlayerId, setMpPlayerId] = React.useState<string | null>(null);
  const [mpError, setMpError] = React.useState<string | null>(null);

  // Single player state
  const soloRef = React.useRef<SinglePlayerController | null>(null);
  const [soloState, setSoloState] = React.useState<RoomStatePayload | null>(null);

  React.useEffect(() => {
    const socket = socketService.getSocket();

    const onConnect = () => {
      setBackendConnected(true);
      const saved = loadSavedSession();
      if (saved && view === 'multiplayer' && !mpRoomState) {
        void socketService
          .joinRoom(saved.roomCode, saved.playerName, saved.reconnectToken)
          .then((res) => {
            if (res.ok && res.roomState) {
              setMpPlayerId(res.playerId);
              setMpRoomState(res.roomState);
            } else {
              clearSession();
            }
          });
      }
    };

    const onDisconnect = () => setBackendConnected(false);
    const onRoomState = (state: RoomStatePayload) => setMpRoomState(state);
    const onKicked = (payload: { reason?: string }) => {
      clearSession();
      setMpRoomState(null);
      setMpPlayerId(null);
      setMpError(payload?.reason || 'You were removed from the room.');
    };

    setBackendConnected(socket.connected);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('room_state', onRoomState);
    socket.on('kicked', onKicked);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('room_state', onRoomState);
      socket.off('kicked', onKicked);
    };
  }, [view, mpRoomState]);

  React.useEffect(() => {
    return () => {
      soloRef.current?.dispose();
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    soundFX.setMuted(next);
    setMuted(next);
  };

  const handleGoHome = () => {
    soloRef.current?.dispose();
    soloRef.current = null;
    setSoloState(null);
    if (mpRoomState) {
      void socketService.emitAck('leave_room');
      clearSession();
      setMpRoomState(null);
      setMpPlayerId(null);
    }
    setMpError(null);
    setView('landing');
  };

  const handleOpenMultiplayer = () => {
    soloRef.current?.dispose();
    soloRef.current = null;
    setSoloState(null);
    setMpError(null);
    setView('multiplayer');
    const saved = loadSavedSession();
    if (saved && socketService.getSocket().connected && !mpRoomState) {
      void socketService
        .joinRoom(saved.roomCode, saved.playerName, saved.reconnectToken)
        .then((res) => {
          if (res.ok && res.roomState) {
            setMpPlayerId(res.playerId);
            setMpRoomState(res.roomState);
          } else {
            clearSession();
          }
        });
    }
  };

  const handleOpenSoloSetup = () => {
    if (mpRoomState) {
      void socketService.emitAck('leave_room');
      clearSession();
      setMpRoomState(null);
      setMpPlayerId(null);
    }
    setView('single_setup');
  };

  const handleQuickPlaySolo = () => {
    const prefs = loadSinglePlayerPrefs();
    handleStartSoloMatch(prefs);
  };

  const handleCreateRoom = async (playerName: string) => {
    const res = await socketService.createRoom(playerName);
    if (!res.ok) {
      setMpError(res.error || 'Could not create room.');
      return;
    }
    setMpPlayerId(res.playerId);
    setMpRoomState(res.roomState);
    saveSession({
      roomCode: res.roomCode,
      playerId: res.playerId,
      playerName: playerName.trim(),
      reconnectToken: res.reconnectToken,
    });
  };

  const handleJoinRoom = async (roomCode: string, playerName: string) => {
    const saved = loadSavedSession();
    const token =
      saved && saved.roomCode === roomCode ? saved.reconnectToken : undefined;
    const res = await socketService.joinRoom(roomCode, playerName, token);
    if (!res.ok) {
      setMpError(res.error || 'Could not join room.');
      return;
    }
    setMpPlayerId(res.playerId);
    setMpRoomState(res.roomState);
    saveSession({
      roomCode: res.roomCode,
      playerId: res.playerId,
      playerName: playerName.trim(),
      reconnectToken: res.reconnectToken,
    });
  };

  const handleLeaveRoom = async () => {
    await socketService.emitAck('leave_room');
    clearSession();
    setMpRoomState(null);
    setMpPlayerId(null);
  };

  const handleStartSoloMatch = (config: {
    playerName: string;
    playerCount: number;
    difficulty: AIDifficulty;
    settings: GameSettings;
  }) => {
    soloRef.current?.dispose();
    const controller = new SinglePlayerController(
      config.playerName,
      config.playerCount,
      config.difficulty,
      config.settings,
      (nextState) => {
        setSoloState(nextState);
      },
    );
    soloRef.current = controller;
    setView('single_game');
  };

  const renderMatchScreen = (
    state: RoomStatePayload,
    playerId: string,
    isMultiplayer: boolean,
  ) => {
    const me = state.players.find((p) => p.id === playerId);
    const isHost = !isMultiplayer || Boolean(me?.isHost);

    if (state.phase === 'reveal') {
      return (
        <CharacterReveal
          roomState={state}
          myPlayerId={playerId}
          isMultiplayer={isMultiplayer}
          onContinue={() => {
            if (isMultiplayer) {
              void socketService.emitAck('king_command');
            } else {
              soloRef.current?.kingCommandPolice();
            }
          }}
        />
      );
    }

    if (state.phase === 'guessing') {
      return (
        <GameplayScreen
          roomState={state}
          myPlayerId={playerId}
          onSubmitGuess={(targetId) => {
            if (isMultiplayer) {
              void socketService.emitAck('submit_guess', { targetPlayerId: targetId });
            } else {
              soloRef.current?.submitHumanGuess(targetId);
            }
          }}
        />
      );
    }

    if (state.phase === 'round_result') {
      return (
        <ResultsScreen
          roomState={state}
          myPlayerId={playerId}
          isHost={isHost}
          onNextRound={() => {
            if (isMultiplayer) {
              void socketService.emitAck('next_round');
            } else {
              soloRef.current?.nextRoundOrFinish();
            }
          }}
        />
      );
    }

    if (state.phase === 'leaderboard') {
      return (
        <LeaderboardScreen
          roomState={state}
          myPlayerId={playerId}
          isHost={isHost}
          isMultiplayer={isMultiplayer}
          onPlayAgain={() => {
            if (isMultiplayer) {
              void socketService.emitAck('play_again');
            } else {
              soloRef.current?.restartMatch();
            }
          }}
          onReturnHome={handleGoHome}
        />
      );
    }

    return null;
  };

  const currentSection =
    view === 'multiplayer'
      ? 'multiplayer'
      : view === 'single_setup' || view === 'single_game'
        ? 'solo'
        : 'landing';

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Hidden SVG filters for Apple-style Liquid Glass refraction & chromatic aberration (inspired by nikdelvin/liquid-glass) */}
      <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute', overflow: 'hidden' }}>
        <defs>
          <filter id="liquid-glass-card" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.014 0.02" numOctaves="2" seed="11" result="noise" />
            <feGaussianBlur in="noise" stdDeviation="2.5" result="softNoise" />
            <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="28" xChannelSelector="R" yChannelSelector="G" result="disp" />
            {/* Subtle chromatic aberration RGB edge split */}
            <feColorMatrix in="disp" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feOffset in="r" dx="1.5" dy="0" result="rShift" />
            <feColorMatrix in="disp" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
            <feColorMatrix in="disp" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
            <feOffset in="b" dx="-1.5" dy="0" result="bShift" />
            <feBlend in="rShift" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="bShift" mode="screen" />
          </filter>
        </defs>
      </svg>
      <InteractiveStage />
      <Navbar
        currentSection={currentSection}
        onGoHome={handleGoHome}
        onGoSolo={handleOpenSoloSetup}
        onGoMultiplayer={handleOpenMultiplayer}
        onOpenGuide={() => setGuideOpen(true)}
        muted={muted}
        onToggleMute={toggleMute}
      />

      <main className="relative z-10 flex-1">
        {view === 'landing' && (
          <LandingPage
            onQuickPlaySolo={handleQuickPlaySolo}
            onCustomizeSolo={handleOpenSoloSetup}
            onPlayMultiplayer={handleOpenMultiplayer}
            onOpenRules={() => setGuideOpen(true)}
          />
        )}

        {view === 'single_setup' && (
          <SinglePlayerSetup
            onBack={handleGoHome}
            onStartMatch={handleStartSoloMatch}
          />
        )}

        {view === 'single_game' &&
          soloState &&
          soloRef.current &&
          renderMatchScreen(soloState, soloRef.current.humanPlayerId, false)}

        {view === 'multiplayer' &&
          (!mpRoomState || mpRoomState.phase === 'lobby' ? (
            <MultiplayerLobby
              roomState={mpRoomState}
              myPlayerId={mpPlayerId}
              backendConnected={backendConnected}
              initialRoomCode={initialUrlRoom}
              errorMessage={mpError}
              onClearError={() => setMpError(null)}
              onBackHome={handleGoHome}
              onCreateRoom={handleCreateRoom}
              onJoinRoom={handleJoinRoom}
              onToggleReady={() => void socketService.emitAck('toggle_ready')}
              onUpdateSettings={(next) =>
                void socketService.emitAck('update_settings', next)
              }
              onKickPlayer={(targetPlayerId) =>
                void socketService.emitAck('kick_player', { targetPlayerId })
              }
              onLeaveRoom={() => void handleLeaveRoom()}
              onStartGame={() =>
                void socketService.emitAck('start_game').then((res) => {
                  if (!res.ok) setMpError(res.error || 'Unable to start game.');
                })
              }
            />
          ) : (
            mpPlayerId && renderMatchScreen(mpRoomState, mpPlayerId, true)
          ))}
      </main>

      <RulesModal
        isOpen={guideOpen}
        onClose={() => setGuideOpen(false)}
        initialTab="howto"
      />
    </div>
  );
}

export default App;
