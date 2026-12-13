import React from 'react';
import { motion } from 'framer-motion';
import { RoomStatePayload } from '@kallan/shared';
import { Crown, Home, RotateCcw, Trophy, ShieldCheck, Skull } from 'lucide-react';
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
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-6">
      {/* Winner Spotlight */}
      {winner && (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel gold-glow rounded-3xl p-8 text-center border-2 border-amber-400/50 space-y-3"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 flex items-center justify-center text-slate-950 shadow-xl">
            <Trophy className="w-9 h-9" />
          </div>
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Grand Champion • {roomState.totalRounds} Rounds
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            {winner.playerName}
          </h1>
          <div className="text-2xl font-black text-amber-300 tabular-nums">
            {winner.totalScore} Points
          </div>
        </motion.div>
      )}

      {/* Full Rankings */}
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <h2 className="font-bold text-lg text-white flex items-center gap-2">
          <Crown className="w-5 h-5 text-amber-300" />
          <span>Final Leaderboard</span>
        </h2>

        <div className="space-y-2.5">
          {roomState.leaderboard.map((entry, idx) => {
            const isWinner = entry.rank === 1;
            const isMe = entry.playerId === myPlayerId;
            return (
              <motion.div
                key={entry.playerId}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.06 }}
                className={`flex items-center justify-between gap-4 p-4 rounded-2xl border ${
                  isWinner
                    ? 'bg-amber-500/15 border-amber-400/50'
                    : isMe
                      ? 'bg-indigo-500/15 border-indigo-400/40'
                      : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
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
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        {(!isMultiplayer || isHost) && (
          <button
            onClick={onPlayAgain}
            className="px-7 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-amber-500/20 transition"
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
