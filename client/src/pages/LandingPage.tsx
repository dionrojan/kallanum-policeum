import React from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  SlidersHorizontal,
  Zap,
  BookOpen,
} from 'lucide-react';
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
      {/* 3D Interactive Full-Stage Hero Card */}
      <Tilt3D
        intensity={4.5}
        glareOpacity={0.14}
        scaleOnHover={1}
        className="glass-panel-borderless rounded-[2rem] p-8 sm:p-12 lg:p-14 flex-1 min-h-[600px] lg:min-h-[calc(100vh-146px)] flex flex-col justify-between overflow-hidden"
      >
        <div className="grid lg:grid-cols-12 gap-10 items-center my-auto w-full preserve-3d">
          <div className="lg:col-span-7 flex flex-col justify-center z-pop-sm">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="font-display hero-title-gold text-4xl sm:text-6xl lg:text-[4.2rem] font-extrabold tracking-tight leading-[1.08] drop-shadow-[0_6px_24px_rgba(245,158,11,0.22)]">
                KALLANUM
                <br />
                POLICE-UM
              </h1>
              <p className="font-malayalam text-2xl sm:text-3xl lg:text-[2rem] font-bold text-indigo-200 mt-5" style={{ color: '#c7d2fe' }}>
                കള്ളനും പോലീസും
              </p>
            </motion.div>

            {/* 3D Extruded Action Buttons */}
            <div className="flex flex-wrap items-center gap-6 pt-20 sm:pt-28">
              <button
                onClick={onQuickPlaySolo}
                style={{ color: '#020617' }}
                className="btn-3d-gold flex items-center justify-center gap-3 px-10 h-[76px] min-w-[280px] rounded-2xl text-slate-950 font-extrabold text-lg sm:text-xl"
              >
                <Zap className="w-6 h-6 fill-current shrink-0" />
                <span>Quick Play Solo</span>
              </button>

              <button
                onClick={onPlayMultiplayer}
                className="btn-3d-indigo flex items-center justify-center gap-3 px-10 h-[76px] min-w-[280px] rounded-2xl text-white font-bold text-lg sm:text-xl"
              >
                <Users className="w-6 h-6 shrink-0" />
                <span>Play with Friends</span>
              </button>
            </div>
          </div>

          {/* Cursor-Responsive 3D Character Deck */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-4 preserve-3d">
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
                  className="chit-surface px-3 py-6 min-h-[172px] rounded-2xl border-0 flex flex-col items-center justify-center text-center preserve-3d"
                >
                  <div className="z-pop-md drop-shadow-[0_12px_16px_rgba(0,0,0,0.65)]">
                    <CharacterArt
                      characterId={char.id}
                      className="w-16 h-16 sm:w-[76px] sm:h-[76px]"
                    />
                  </div>
                  <div className="z-pop-sm mt-3 text-[13px] font-bold text-white">
                    {char.name}
                  </div>
                  <div className="z-pop-sm text-[11px] text-amber-300 font-extrabold mt-0.5">
                    {char.defaultPoints} pts
                  </div>
                </Tilt3D>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom-Right Secondary Links */}
        <div className="flex flex-wrap items-center justify-end gap-6 pt-8 text-sm z-pop-sm">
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
      </Tilt3D>
    </div>
  );
};
