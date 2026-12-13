import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CHARACTER_MAP, getCharacterPoints, RoomStatePayload } from '@kallan/shared';
import { Clock, Crown, ShieldAlert, CheckCircle2, EyeOff } from 'lucide-react';
import { CharacterCard } from '../components/CharacterCard';
import { CharacterArt } from '../components/CharacterArt';
import { soundFX } from '../engine/soundEffects';

interface GameplayScreenProps {
  roomState: RoomStatePayload;
  myPlayerId: string;
  onSubmitGuess: (targetPlayerId: string) => void;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  roomState,
  myPlayerId,
  onSubmitGuess,
}) => {
  const [selectedSuspectId, setSelectedSuspectId] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);
  const [secondsLeft, setSecondsLeft] = React.useState(roomState.settings.roundTimerSeconds);

  const clockOffsetRef = React.useRef(roomState.serverNow - Date.now());
  React.useEffect(() => {
    clockOffsetRef.current = roomState.serverNow - Date.now();
  }, [roomState.serverNow]);

  React.useEffect(() => {
    setSelectedSuspectId(null);
    setSubmitted(false);
  }, [roomState.currentRound]);

  React.useEffect(() => {
    const updateTimer = () => {
      if (!roomState.phaseEndsAt) {
        setSecondsLeft(0);
        return;
      }
      const estimatedServerNow = Date.now() + clockOffsetRef.current;
      const remaining = Math.max(
        0,
        Math.ceil((roomState.phaseEndsAt - estimatedServerNow) / 1000),
      );
      setSecondsLeft((prev) => {
        if (remaining !== prev && remaining <= 5 && remaining > 0) {
          soundFX.playTick();
        }
        return remaining;
      });
    };

    updateTimer();
    const interval = window.setInterval(updateTimer, 250);
    return () => window.clearInterval(interval);
  }, [roomState.phaseEndsAt]);

  const kingPlayer = roomState.players.find((p) => p.id === roomState.kingPlayerId);
  const myChar = roomState.myCharacterId ? CHARACTER_MAP[roomState.myCharacterId] : null;
  const myPoints = roomState.myCharacterId
    ? getCharacterPoints(roomState.myCharacterId, roomState.settings)
    : 0;
  const timerPct = Math.min(
    100,
    Math.max(0, (secondsLeft / Math.max(1, roomState.settings.roundTimerSeconds)) * 100),
  );

  const handleConfirmGuess = () => {
    if (!roomState.canGuess || !selectedSuspectId || submitted) return;
    setSubmitted(true);
    onSubmitGuess(selectedSuspectId);
  };

  const selectedPlayer = roomState.players.find((p) => p.id === selectedSuspectId);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-28 sm:py-8 sm:pb-24 space-y-5">
      {/* Top Status & Timer */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Round {roomState.currentRound} / {roomState.totalRounds}
              {roomState.roomCode !== 'SOLO' && ` • Room ${roomState.roomCode}`}
            </div>
            <div className="flex items-center gap-2 text-white font-bold text-sm sm:text-lg">
              <Crown className="w-5 h-5 text-amber-400 shrink-0" />
              <span className="truncate">
                King {kingPlayer?.name ?? ''}:{' '}
                <span className="text-amber-300">&ldquo;Police, catch the Thief!&rdquo;</span>
              </span>
            </div>
          </div>

          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl border font-mono font-extrabold text-lg sm:text-xl shrink-0 ${
              secondsLeft <= 7
                ? 'bg-rose-500/20 border-rose-400/60 text-rose-200 animate-pulse'
                : 'bg-slate-950/70 border-amber-400/35 text-amber-300'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span className="tabular-nums">{secondsLeft}s</span>
          </div>
        </div>

        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className={`h-full ${
              secondsLeft <= 7
                ? 'bg-gradient-to-r from-rose-500 to-orange-400'
                : 'bg-gradient-to-r from-amber-400 to-indigo-400'
            }`}
            animate={{ width: `${timerPct}%` }}
            transition={{ duration: 0.25 }}
          />
        </div>
      </div>

      {/* My Role + Objective Strip */}
      <div className="grid md:grid-cols-12 gap-4 items-stretch">
        <div className="md:col-span-4 glass-panel rounded-2xl p-4 flex items-center gap-3.5 border border-amber-400/20">
          <CharacterArt
            characterId={roomState.myCharacterId ?? 'hidden'}
            className="w-16 h-16 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <EyeOff className="w-3 h-3 text-amber-300" />
              <span>Your Secret Role</span>
            </div>
            <div className="font-display text-lg font-extrabold text-white truncate">
              {myChar?.name ?? 'Hidden'}
            </div>
            <div className="text-xs text-amber-300 font-malayalam">
              {myChar?.malayalamName} • {myPoints} pts
            </div>
          </div>
        </div>

        <div className="md:col-span-8 glass-panel rounded-2xl p-4 flex items-center justify-between gap-4">
          {roomState.canGuess ? (
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-blue-300 font-extrabold text-sm sm:text-base">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>You are the Police! Tap a suspect card below</span>
              </div>
              <p className="text-xs text-slate-300">
                Pick who you think is the Thief (excluding the King and yourself), then
                confirm your accusation.
              </p>
            </div>
          ) : (
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-sm sm:text-base">
                <ShieldAlert className="w-5 h-5 shrink-0 animate-pulse" />
                <span>
                  {roomState.myCharacterId === 'thief'
                    ? 'You are the Thief — keep a low profile!'
                    : 'The Police is inspecting the court...'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {roomState.myCharacterId === 'thief'
                  ? 'If the Police picks wrong or runs out of time, you win their points.'
                  : 'Waiting for the Police to make an accusation.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Player Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {roomState.players.map((player) => {
          const isMe = player.id === myPlayerId;
          const isKing = player.id === roomState.kingPlayerId;
          const isTargetable = roomState.canGuess && !isMe && !isKing && !submitted;

          const visibleCharacter =
            player.revealedCharacterId ?? (isMe ? roomState.myCharacterId : null);

          return (
            <CharacterCard
              key={player.id}
              characterId={visibleCharacter}
              playerName={player.name}
              score={player.score}
              settings={roomState.settings}
              isMe={isMe}
              isKing={isKing}
              isTargetable={isTargetable}
              isSelected={selectedSuspectId === player.id}
              onSelect={() => setSelectedSuspectId(player.id)}
            />
          );
        })}
      </div>

      {/* Floating Confirm Bar for Police (mobile & desktop friendly) */}
      <AnimatePresence>
        {roomState.canGuess && selectedPlayer && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-lg"
          >
            <div className="glass-panel rounded-2xl p-3.5 border border-amber-400/50 shadow-2xl flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                  Selected Suspect
                </div>
                <div className="text-sm sm:text-base font-extrabold text-white truncate">
                  {selectedPlayer.name}
                </div>
              </div>
              <button
                onClick={handleConfirmGuess}
                disabled={submitted}
                className="shrink-0 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-sm flex items-center gap-2 shadow-lg shadow-amber-500/25 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Accuse as Thief</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
