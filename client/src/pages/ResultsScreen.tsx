import React from 'react';
import { motion } from 'framer-motion';
import { CHARACTER_MAP, RoomStatePayload } from '@kallan/shared';
import { ArrowRight, CheckCircle2, Clock, Skull, Trophy } from 'lucide-react';
import { CharacterCard } from '../components/CharacterCard';
import { Tilt3D } from '../components/Tilt3D';
import { soundFX } from '../engine/soundEffects';

interface ResultsScreenProps {
  roomState: RoomStatePayload;
  myPlayerId: string;
  isHost: boolean;
  onNextRound: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  roomState,
  myPlayerId,
  isHost,
  onNextRound,
}) => {
  const result = roomState.lastRoundResult;

  React.useEffect(() => {
    if (!result) return;
    if (result.policeSucceeded) {
      soundFX.playSuccess();
    } else {
      soundFX.playFail();
    }
  }, [result]);

  if (!result) return null;

  const policePlayer = roomState.players.find((p) => p.id === result.policePlayerId);
  const thiefPlayer = roomState.players.find((p) => p.id === result.thiefPlayerId);
  const guessedPlayer = result.guessedPlayerId
    ? roomState.players.find((p) => p.id === result.guessedPlayerId)
    : null;
  const isFinalRound = roomState.currentRound >= roomState.totalRounds;

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* 3D Outcome Banner */}
      <Tilt3D intensity={4} glareOpacity={0.14} scaleOnHover={1}>
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`glass-panel rounded-3xl p-6 sm:p-8 border-2 ${
            result.policeSucceeded
              ? 'border-emerald-400/50 bg-emerald-950/25'
              : 'border-rose-400/50 bg-rose-950/25'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-amber-300">
                <span>
                  Round {result.roundNumber} of {roomState.totalRounds} Result
                </span>
              </div>

              {result.policeSucceeded ? (
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-emerald-300 flex items-center gap-2.5">
                  <CheckCircle2 className="w-7 h-7 shrink-0" />
                  <span>Justice Served! Police Caught the Thief!</span>
                </h1>
              ) : result.timedOut ? (
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-rose-300 flex items-center gap-2.5">
                  <Clock className="w-7 h-7 shrink-0" />
                  <span>Time Expired! The Thief Escaped!</span>
                </h1>
              ) : (
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-rose-300 flex items-center gap-2.5">
                  <Skull className="w-7 h-7 shrink-0" />
                  <span>Wrong Guess! The Thief Stole Police Points!</span>
                </h1>
              )}

              <p className="text-sm sm:text-base text-slate-200">
                <strong>{policePlayer?.name}</strong> (Police){' '}
                {result.timedOut
                  ? 'ran out of time. '
                  : `accused ${guessedPlayer?.name ?? 'someone'}. `}
                The actual Thief (Kallan) was{' '}
                <strong className="text-rose-300">{thiefPlayer?.name}</strong>!
                {!result.policeSucceeded &&
                  ' Police gets 0 pts and Thief takes the Police points.'}
              </p>
            </div>

            {isHost ? (
              <button
                onClick={onNextRound}
                className="btn-3d-gold shrink-0 px-6 py-4 rounded-2xl text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2"
              >
                {isFinalRound ? (
                  <>
                    <Trophy className="w-4 h-4" />
                    <span>View Final Leaderboard</span>
                  </>
                ) : (
                  <>
                    <span>Start Round {roomState.currentRound + 1}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-300">
                Waiting for host to continue...
              </div>
            )}
          </div>
        </motion.div>
      </Tilt3D>

      {/* Revealed 3D Character Cards */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-3">
          All Characters Revealed &amp; Points Awarded
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {result.outcomes.map((outcome, idx) => (
            <motion.div
              key={outcome.playerId}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <CharacterCard
                characterId={outcome.characterId}
                playerName={outcome.playerName}
                score={outcome.totalScore}
                pointsDelta={outcome.pointsAwarded}
                settings={roomState.settings}
                isMe={outcome.playerId === myPlayerId}
                isKing={outcome.characterId === 'king'}
                wasGuessed={outcome.wasGuessedAsThief}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Round Scoreboard Table */}
      <div className="glass-panel rounded-3xl p-5 overflow-x-auto">
        <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300 mb-3">
          Cumulative Standings
        </h3>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase text-slate-400">
              <th className="py-2 pr-3">Player</th>
              <th className="py-2 pr-3">Role This Round</th>
              <th className="py-2 pr-3 text-right">Round Pts</th>
              <th className="py-2 text-right">Total Score</th>
            </tr>
          </thead>
          <tbody>
            {[...result.outcomes]
              .sort((a, b) => b.totalScore - a.totalScore)
              .map((o) => (
                <tr key={o.playerId} className="border-b border-white/5 last:border-0">
                  <td className="py-2.5 pr-3 font-bold text-white">
                    {o.playerName}
                    {o.playerId === myPlayerId && (
                      <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/30 text-indigo-200">
                        YOU
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 text-slate-300">
                    {CHARACTER_MAP[o.characterId].name}
                  </td>
                  <td
                    className={`py-2.5 pr-3 text-right font-bold tabular-nums ${
                      o.pointsAwarded > 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    +{o.pointsAwarded}
                  </td>
                  <td className="py-2.5 text-right font-extrabold text-amber-300 tabular-nums">
                    {o.totalScore}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
