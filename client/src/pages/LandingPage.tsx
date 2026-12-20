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

interface CutoutRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onQuickPlaySolo,
  onCustomizeSolo,
  onPlayMultiplayer,
  onOpenRules,
}) => {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const slotRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const [cutouts, setCutouts] = React.useState<{
    sw: number;
    sh: number;
    rects: CutoutRect[];
  }>({ sw: 0, sh: 0, rects: [] });

  React.useLayoutEffect(() => {
    const measure = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const sRect = stage.getBoundingClientRect();
      if (sRect.width === 0 || sRect.height === 0) return;
      const rects: CutoutRect[] = [];
      for (const el of slotRefs.current) {
        if (!el) continue;
        const r = el.getBoundingClientRect();
        rects.push({
          x: r.left - sRect.left,
          y: r.top - sRect.top,
          w: r.width,
          h: r.height,
        });
      }
      setCutouts({ sw: sRect.width, sh: sRect.height, rects });
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', measure);
    const raf = requestAnimationFrame(measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      ro.disconnect();
    };
  }, []);

  const maskDataUri = React.useMemo(() => {
    if (!cutouts.sw || !cutouts.sh || cutouts.rects.length === 0) return undefined;
    const holes = cutouts.rects
      .map(
        (r) =>
          `<rect x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}" width="${r.w.toFixed(1)}" height="${r.h.toFixed(1)}" rx="8" ry="8" fill="black"/>`,
      )
      .join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cutouts.sw.toFixed(1)}" height="${cutouts.sh.toFixed(1)}" viewBox="0 0 ${cutouts.sw.toFixed(1)} ${cutouts.sh.toFixed(1)}"><rect width="100%" height="100%" fill="white"/>${holes}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }, [cutouts]);

  return (
    <div className="relative z-10 w-full max-w-[1720px] min-h-[calc(100vh-82px)] mx-auto px-4 sm:px-8 lg:px-16 py-6 sm:py-8 flex flex-col">
      {/* Unified Full-Stage Hero Card with 6 Real Cutout Holes behind the Liquid Glass Character Cards */}
      <div
        ref={stageRef}
        className="relative rounded-[2rem] p-8 sm:p-12 lg:p-14 flex-1 min-h-[600px] lg:min-h-[calc(100vh-146px)] flex flex-col justify-between"
      >
        {/* Sibling Better-Blur glass layer with 6 punched-out rectangular holes (never traps children in a backdrop root) */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            ...(maskDataUri
              ? {
                  WebkitMaskImage: maskDataUri,
                  maskImage: maskDataUri,
                  WebkitMaskSize: '100% 100%',
                  maskSize: '100% 100%',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                }
              : {}),
          }}
          className="glass-panel-borderless pointer-events-none rounded-[2rem]"
        />

        {/* Foreground Content */}
        <div className="relative z-10 grid lg:grid-cols-12 gap-10 items-center my-auto w-full preserve-3d">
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
              <p
                className="font-malayalam text-2xl sm:text-3xl lg:text-[2rem] font-bold text-indigo-200 mt-5"
                style={{ color: '#c7d2fe' }}
              >
                കള്ളനും പോലീസും
              </p>
            </motion.div>
          </div>

          {/* 6 Rectangular Liquid Glass Character Cards floating directly over the punched-out real-canvas holes */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 preserve-3d">
            {CORE_CHARACTERS.map((char, idx) => (
              <div
                key={char.id}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
              >
                <motion.div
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
                      <CharacterArt
                        characterId={char.id}
                        className="w-16 h-16"
                      />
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
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Row: Primary CTAs (Left) aligned with Secondary Links (Right) */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-6 pt-8">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onQuickPlaySolo}
              style={{ color: '#020617', minWidth: 260, height: 76, position: 'relative', zIndex: 20 }}
              className="btn-3d-gold flex items-center justify-center gap-3 px-10 rounded-2xl text-slate-950 font-extrabold text-lg sm:text-xl cursor-pointer"
            >
              <Zap className="w-6 h-6 fill-current shrink-0" />
              <span>Quick Play Solo</span>
            </button>

            <button
              type="button"
              onClick={onPlayMultiplayer}
              style={{ color: '#ffffff', minWidth: 260, height: 76, position: 'relative', zIndex: 20 }}
              className="btn-3d-indigo flex items-center justify-center gap-3 px-10 rounded-2xl text-white font-bold text-lg sm:text-xl cursor-pointer"
            >
              <Users className="w-6 h-6 shrink-0" />
              <span>Play with Friends</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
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
      </div>
    </div>
  );
};
