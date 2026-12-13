import React from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Bot,
  SlidersHorizontal,
  Zap,
  Crown,
  ShieldAlert,
  Coins,
  Trophy,
  BookOpen,
} from 'lucide-react';
import { CORE_CHARACTERS } from '@kallan/shared';
import { CharacterArt } from '../components/CharacterArt';
import { loadSinglePlayerStats } from '../engine/singlePlayerEngine';

interface LandingPageProps {
  onQuickPlaySolo: () => void;
  onCustomizeSolo: () => void;
  onPlayMultiplayer: () => void;
  onOpenRules: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onQuickPlaySolo,
  onCustomizeSolo,
  onPlayMultiplayer,
  onOpenRules,
}) => {
  const soloStats = React.useMemo(() => loadSinglePlayerStats(), []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-10 space-y-8">
      {/* Main Hero */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-3xl p-6 sm:p-10 relative overflow-hidden"
      >
        <div className="absolute -top-28 -right-28 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-28 -left-28 w-80 h-80 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/25 text-amber-300 text-xs font-semibold">
              <Crown className="w-3.5 h-3.5" />
              <span>Kerala&apos;s Classic Guessing Game</span>
            </div>

            <div>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-amber-300 to-yellow-200 leading-tight">
                KALLANUM POLICE-UM
              </h1>
              <p className="font-malayalam text-xl sm:text-2xl font-bold text-slate-200 mt-1">
                കള്ളനും പോലീസും
              </p>
            </div>

            <p className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">
              Draw a secret royal chit, watch the King summon the Police, and catch the
              hidden Thief before the 30-second timer runs out.
            </p>

            {/* Streamlined Primary Actions */}
            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <button
                onClick={onQuickPlaySolo}
                className="flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-base shadow-xl shadow-amber-500/20 transition active:scale-[0.99]"
              >
                <Zap className="w-5 h-5 fill-current" />
                <span>Quick Play Solo</span>
              </button>

              <button
                onClick={onPlayMultiplayer}
                className="flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/35 text-white font-bold text-base shadow-lg shadow-indigo-950/50 transition active:scale-[0.99]"
              >
                <Users className="w-5 h-5" />
                <span>Play with Friends</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
              <button
                onClick={onCustomizeSolo}
                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-amber-300 font-semibold transition"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Customize Solo Match (AI Difficulty &amp; Players)</span>
              </button>

              <button
                onClick={onOpenRules}
                className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white font-semibold transition"
              >
                <BookOpen className="w-4 h-4" />
                <span>Full Rules &amp; Points</span>
              </button>
            </div>
          </div>

          {/* Core 6 Character Cards */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-2.5 sm:gap-3">
            {CORE_CHARACTERS.map((char, idx) => (
              <motion.div
                key={char.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * idx }}
                whileHover={{ y: -3 }}
                className="chit-surface p-3 rounded-2xl border border-white/[0.08] flex flex-col items-center text-center"
              >
                <CharacterArt characterId={char.id} className="w-15 h-15 sm:w-17 sm:h-17" />
                <div className="mt-2 text-xs font-bold text-white">{char.name}</div>
                <div className="text-[10px] text-amber-300 font-bold">
                  {char.defaultPoints} pts
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Simple 3-Step Visual How It Works + Solo Stats */}
      <section className="grid md:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <div className="w-9 h-9 rounded-xl bg-amber-400/15 text-amber-300 flex items-center justify-center">
            <Crown className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white text-sm">1. Secret Chits</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Everyone gets a random character privately. The King reveals first.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-300 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white text-sm">2. Catch the Thief</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            The King commands the Police to find the Thief before time runs out.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <div className="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-300 flex items-center justify-center">
            <Coins className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-white text-sm">3. 200-Pt Steal Rule</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Wrong guess or timeout? Police gets 0 and Thief steals Police&apos;s 200 pts!
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-300 flex items-center justify-center">
            {soloStats.matchesPlayed > 0 ? (
              <Trophy className="w-5 h-5" />
            ) : (
              <Bot className="w-5 h-5" />
            )}
          </div>
          <h3 className="font-bold text-white text-sm">Your Solo Record</h3>
          {soloStats.matchesPlayed > 0 ? (
            <div className="flex items-baseline justify-between pt-1">
              <div>
                <div className="text-lg font-extrabold text-amber-300">
                  {soloStats.bestScore}
                </div>
                <div className="text-[10px] text-slate-400 uppercase">Best Score</div>
              </div>
              <div className="text-right">
                <div className="text-lg font-extrabold text-emerald-300">
                  {soloStats.matchesWon}/{soloStats.matchesPlayed}
                </div>
                <div className="text-[10px] text-slate-400 uppercase">Wins</div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-300 leading-relaxed">
              Play offline anytime against Easy, Medium, or Hard AI opponents.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
