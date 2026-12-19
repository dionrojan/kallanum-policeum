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
import { Tilt3D } from '../components/Tilt3D';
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
    <div className="relative z-10 max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-9">
      {/* 3D Interactive Hero Stage */}
      <Tilt3D
        intensity={4.5}
        glareOpacity={0.14}
        scaleOnHover={1}
        className="glass-panel rounded-[2rem] p-6 sm:p-10 overflow-hidden"
      >
        <div className="grid lg:grid-cols-12 gap-8 items-center preserve-3d">
          <div className="lg:col-span-7 space-y-5 z-pop-sm">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/12 border border-amber-400/35 text-amber-300 text-xs font-bold tracking-wide shadow-lg shadow-amber-500/10"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Kerala&apos;s Classic Guessing Game • Interactive 3D Edition</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-amber-100 via-amber-300 to-yellow-500 leading-[1.08] drop-shadow-[0_6px_24px_rgba(245,158,11,0.22)]">
                KALLANUM POLICE-UM
              </h1>
              <p className="font-malayalam text-xl sm:text-2xl font-bold text-indigo-200 mt-1.5">
                കള്ളനും പോലീസും
              </p>
            </motion.div>

            <p className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">
              Draw your secret royal chit, wait for the King&apos;s decree, and catch the
              hidden Thief before the 30-second countdown runs out.
            </p>

            {/* 3D Extruded Action Buttons */}
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <button
                onClick={onQuickPlaySolo}
                className="btn-3d-gold flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl text-slate-950 font-extrabold text-base"
              >
                <Zap className="w-5 h-5 fill-current" />
                <span>Quick Play Solo</span>
              </button>

              <button
                onClick={onPlayMultiplayer}
                className="btn-3d-indigo flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl text-white font-bold text-base"
              >
                <Users className="w-5 h-5" />
                <span>Play with Friends</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-sm">
              <button
                onClick={onCustomizeSolo}
                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-amber-300 font-semibold transition"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Customize Solo Match</span>
              </button>

              <button
                onClick={onOpenRules}
                className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white font-semibold transition"
              >
                <BookOpen className="w-4 h-4" />
                <span>Rules &amp; Scoring</span>
              </button>
            </div>
          </div>

          {/* Cursor-Responsive 3D Character Deck */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-3 preserve-3d">
            {CORE_CHARACTERS.map((char, idx) => (
              <motion.div
                key={char.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * idx }}
              >
                <Tilt3D
                  intensity={18}
                  glareOpacity={0.32}
                  scaleOnHover={1.06}
                  className="chit-surface p-3 rounded-2xl border border-white/15 flex flex-col items-center text-center preserve-3d"
                >
                  <div className="z-pop-md drop-shadow-[0_12px_16px_rgba(0,0,0,0.65)]">
                    <CharacterArt
                      characterId={char.id}
                      className="w-16 h-16 sm:w-18 sm:h-18"
                    />
                  </div>
                  <div className="z-pop-sm mt-2 text-xs font-bold text-white">
                    {char.name}
                  </div>
                  <div className="z-pop-sm text-[10px] text-amber-300 font-extrabold">
                    {char.defaultPoints} pts
                  </div>
                </Tilt3D>
              </motion.div>
            ))}
          </div>
        </div>
      </Tilt3D>

      {/* 3D Interactive Feature Tiles */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: <Crown className="w-5 h-5" />,
            color: 'bg-amber-400/15 text-amber-300 border-amber-400/25',
            title: '1. Secret Chits',
            desc: 'Random role dealt to every player privately. The King reveals first.',
          },
          {
            icon: <ShieldAlert className="w-5 h-5" />,
            color: 'bg-blue-500/15 text-blue-300 border-blue-400/25',
            title: '2. Catch the Thief',
            desc: 'The King orders the Police to spot the hidden Kallan in 30 seconds.',
          },
          {
            icon: <Coins className="w-5 h-5" />,
            color: 'bg-rose-500/15 text-rose-300 border-rose-400/25',
            title: '3. 200-Pt Steal Rule',
            desc: 'Wrong guess or timeout? Police scores 0 and Thief steals 200 pts!',
          },
        ].map((card) => (
          <Tilt3D
            key={card.title}
            intensity={12}
            glareOpacity={0.2}
            className="glass-panel rounded-2xl p-5 space-y-2.5 preserve-3d h-full"
          >
            <div
              className={`z-pop-md w-10 h-10 rounded-xl border flex items-center justify-center ${card.color}`}
            >
              {card.icon}
            </div>
            <h3 className="z-pop-sm font-bold text-white text-sm">{card.title}</h3>
            <p className="z-pop-sm text-xs text-slate-300 leading-relaxed">
              {card.desc}
            </p>
          </Tilt3D>
        ))}

        <Tilt3D
          intensity={12}
          glareOpacity={0.2}
          className="glass-panel rounded-2xl p-5 space-y-2.5 preserve-3d h-full"
        >
          <div className="z-pop-md w-10 h-10 rounded-xl border bg-emerald-500/15 text-emerald-300 border-emerald-400/25 flex items-center justify-center">
            {soloStats.matchesPlayed > 0 ? (
              <Trophy className="w-5 h-5" />
            ) : (
              <Bot className="w-5 h-5" />
            )}
          </div>
          <h3 className="z-pop-sm font-bold text-white text-sm">Your Solo Record</h3>
          {soloStats.matchesPlayed > 0 ? (
            <div className="z-pop-sm flex items-baseline justify-between pt-1">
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
            <p className="z-pop-sm text-xs text-slate-300 leading-relaxed">
              Play offline anytime against Easy, Medium, or Hard AI opponents.
            </p>
          )}
        </Tilt3D>
      </section>
    </div>
  );
};
