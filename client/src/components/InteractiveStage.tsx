import React from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';

/**
 * Full-viewport cursor-responsive 3D ambient backdrop:
 * - Soft radial cursor aura following pointer smoothly
 * - Subtle parallax floating light orbs
 * - 3D perspective floor grid
 */
export const InteractiveStage: React.FC = () => {
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.35);

  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 24 });

  const pctX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const pctY = useTransform(smoothY, [0, 1], ['0%', '100%']);

  const orb1X = useTransform(smoothX, [0, 1], [-36, 36]);
  const orb1Y = useTransform(smoothY, [0, 1], [-24, 24]);
  const orb2X = useTransform(smoothX, [0, 1], [32, -32]);
  const orb2Y = useTransform(smoothY, [0, 1], [24, -24]);
  const gridShiftX = useTransform(smoothX, [0, 1], [18, -18]);

  const cursorSpotlight = useMotionTemplate`radial-gradient(620px circle at ${pctX} ${pctY}, rgba(245, 197, 66, 0.11), rgba(99, 102, 241, 0.06) 42%, transparent 72%)`;

  React.useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointerX.set(e.clientX / w);
      pointerY.set(e.clientY / h);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [pointerX, pointerY]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Dynamic cursor light */}
      <motion.div
        style={{ background: cursorSpotlight }}
        className="absolute inset-0"
      />

      {/* Parallax depth orbs */}
      <motion.div
        style={{ x: orb1X, y: orb1Y }}
        className="absolute -top-32 left-[8%] w-[440px] h-[440px] rounded-full bg-indigo-600/18 blur-[110px]"
      />
      <motion.div
        style={{ x: orb2X, y: orb2Y }}
        className="absolute top-[30%] -right-24 w-[420px] h-[420px] rounded-full bg-amber-500/12 blur-[120px]"
      />
      <motion.div
        style={{ x: orb1X }}
        className="absolute -bottom-36 left-[38%] w-[480px] h-[360px] rounded-full bg-purple-600/12 blur-[120px]"
      />

      {/* 3D Horizon Perspective Grid */}
      <motion.div
        style={{ x: gridShiftX }}
        className="absolute inset-x-0 bottom-0 h-[44vh] opacity-60"
      >
        <div className="cyber-grid-floor w-full h-full" />
      </motion.div>
    </div>
  );
};
