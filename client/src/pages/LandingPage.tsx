import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, SlidersHorizontal, Users, Zap } from 'lucide-react';
import { CORE_CHARACTERS } from '@kallan/shared';
import { CharacterArt } from '../components/CharacterArt';
import { Tilt3D } from '../components/Tilt3D';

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
  return (
    <div className="relative z-10 w-full max-w-[1720px] min-h-[calc(100vh-82px)] mx-auto px-4 sm:px-8 lg:px-16 py-6 sm:py-8 flex flex-col">
      <div className="flex-1 min-h-[600px] lg:min-h-[calc(100vh-146px)] p-8 sm:p-12 lg:p-14 flex flex-col justify-between">
        {/* Main Hero Row */}
        <div className="grid lg:grid-cols-12 gap-10 items-center my-auto w-full preserve-3d">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="font-display hero-title-gold text-4xl sm:text-6xl lg:text-[4.2rem] font-extrabold tracking-tight leading-[1.08] drop-shadow-[0_6px_24px_rgba(245,158,11,0.22)]">
                KALLANUM
                <br />
                POLICE-UM
              </h1>
              <p className="font-malayalam hero-subtitle text-2xl sm:text-3xl lg:text-[2rem] font-bold mt-5">
                കള്ളനും പോലീസും
              </p>
            </motion.div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 preserve-3d">
            {CORE_CHARACTERS.map((char, idx) => (
              <motion.div
                key={char.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * idx }}
              >
                <Tilt3D
                  intensity={14}
                  glareOpacity={0.28}
                  scaleOnHover={1.04}
                  className="liquid-glass-tile px-5 py-5 min-h-[116px] rounded-lg flex items-center gap-4 text-left preserve-3d"
                >
                  <div className="z-pop-md drop-shadow-[0_10px_14px_rgba(0,0,0,0.65)] shrink-0">
                    <CharacterArt characterId={char.id} className="w-16 h-16" />
                  </div>
                  <div className="z-pop-sm min-w-0">
                    <div className="text-sm font-bold text-white truncate">
                      {char.name}
                    </div>
                    <div className="text-xs text-amber-300 font-extrabold mt-0.5 tabular-nums">
                      {char.defaultPoints} pts
                    </div>
                  </div>
                </Tilt3D>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom Actions Row */}
        <div className="flex flex-wrap items-center justify-between gap-6 pt-8">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onQuickPlaySolo}
              className="btn-3d-gold hero-cta flex items-center justify-center gap-3 px-10 rounded-2xl font-extrabold text-lg sm:text-xl cursor-pointer"
            >
              <Zap className="w-6 h-6 fill-current shrink-0" />
              <span>Quick Play Solo</span>
            </button>

            <button
              type="button"
              onClick={onPlayMultiplayer}
              className="btn-3d-indigo hero-cta flex items-center justify-center gap-3 px-10 rounded-2xl font-bold text-lg sm:text-xl cursor-pointer"
            >
              <Users className="w-6 h-6 shrink-0" />
              <span>Play with Friends</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <button
              type="button"
              onClick={onCustomizeSolo}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-amber-300 font-semibold transition cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Customize Solo Match</span>
            </button>

            <button
              type="button"
              onClick={onOpenRules}
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white font-semibold transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Rules &amp; Scoring</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
