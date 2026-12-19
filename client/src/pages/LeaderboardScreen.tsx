import React from 'react';
import { motion } from 'framer-motion';
import { RoomStatePayload } from '@kallan/shared';
import { Crown, Home, RotateCcw, Trophy, ShieldCheck, Skull } from 'lucide-react';
import { Tilt3D } from '../components/Tilt3D';
import { soundFX } from '../engine/soundEffects';

interface LeaderboardScreenProps {
  roomState: RoomStatePayload;
  myPlayerId: string;
  isHost: boolean;
  isMultiplayer: boolean;
  onPlayAgain: () => void;
  onReturnHome: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  roomState,
  myPlayerId,
  isHost,
  isMultiplayer,
  onPlayAgain,
  onReturnHome,
}) => {
  React.useEffect(() => {
    soundFX.playSuccess();
  }, []);

  const winner = roomState.leaderboard[0];

  return (
    <div className="relative z-10 max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-6">
      {/* 3D Winner Trophy Spotlight */}
      {winner && (
        <Tilt3D intensity={10} glareOpacity={0.28} scaleOnHover={1.015}>
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel gold-glow rounded-3xl p-8 text-center border-2 border-amber-400/55 space-y-3 preserve-3d"
          >
            <div className="z-pop-lg w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 flex items-center justify-center text-slate-950 shadow-2xl">
              <Trophy className="w-9 h-9" />
            </div>
            <div className="z-pop-sm text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
              Grand Champion • {roomState.totalRounds} Rounds
            </div>
            <h1 className="z-pop-md font-display text-3xl sm:text-4xl font-extrabold text-white">
              {winner.playerName}
            </h1>
            <div className="z-pop-sm text-2xl font-black text-amber-300 tabular-nums">
              {winner.totalScore} Points
            </div>
          </motion.div>
        </Tilt3D>
      )}

      {/* Full Rankings */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <h2 className="font-bold text-lg text-white flex items-center gap-2">
          <Crown className="w-5 h-5 text-amber-300" />
          <span>Final Leaderboard</span>
        </h2>

        <div className="space-y-3">
          {roomState.leaderboard.map((entry, idx) => {
            const isWinner = entry.rank === 1;
            const isMe = entry.playerId === myPlayerId;
            return (
              <motion.div
                key={entry.playerId}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.06 }}
              >
                <Tilt3D
                  intensity={6}
                  glareOpacity={0.14}
                  scaleOnHover={1.012}
                  className={`flex items-center justify-between gap-4 p-4 rounded-2xl border ${
                    isWinner
                      ? 'bg-amber-500/15 border-amber-400/50'
                      : isMe
                        ? 'bg-indigo-500/15 border-indigo-400/40'
                        : 'chit-surface border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 shadow ${
                        entry.rank === 1
                          ? 'bg-amber-400 text-slate-950'
                          : entry.rank === 2
                            ? 'bg-slate-300 text-slate-950'
                            : entry.rank === 3
                              ? 'bg-amber-700 text-amber-100'
                              : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      #{entry.rank}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">
                        {entry.playerName}
                        {isMe && (
                          <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-blue-300" />
                          Police catches: {entry.winsAsPolice}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Skull className="w-3.5 h-3.5 text-rose-300" />
                          Thief escapes: {entry.escapesAsThief}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xl font-black text-amber-300 tabular-nums">
                      {entry.totalScore}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Points
                    </div>
                  </div>
                </Tilt3D>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 3D Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        {(!isMultiplayer || isHost) && (
          <button
            onClick={onPlayAgain}
            className="btn-3d-gold px-7 py-4 rounded-2xl text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isMultiplayer ? 'Play Again (Back to Lobby)' : 'Play Again'}</span>
          </button>
        )}

        <button
          onClick={onReturnHome}
          className="px-7 py-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
        >
          <Home className="w-4 h-4" />
          <span>Return to Home</span>
        </button>
      </div>
    </div>
  );
};
