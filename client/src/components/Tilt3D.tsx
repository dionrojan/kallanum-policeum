import React from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';

interface Tilt3DProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  glareOpacity?: number;
  disabled?: boolean;
  onClick?: () => void;
  asButton?: boolean;
  buttonDisabled?: boolean;
  scaleOnHover?: number;
  style?: React.CSSProperties;
}

/**
 * Interactive cursor-responsive 3D tilt container with spring physics,
 * real-time specular glare spotlight, and true Z-depth preservation.
 */
export const Tilt3D: React.FC<Tilt3DProps> = ({
  children,
  className = '',
  intensity = 12,
  glareOpacity = 0.22,
  disabled = false,
  onClick,
  asButton = false,
  buttonDisabled = false,
  scaleOnHover = 1.02,
  style,
}) => {
  const ref = React.useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);
  const hovered = useMotionValue(0);

  const smoothX = useSpring(rawX, { stiffness: 260, damping: 24, mass: 0.5 });
  const smoothY = useSpring(rawY, { stiffness: 260, damping: 24, mass: 0.5 });
  const smoothHover = useSpring(hovered, { stiffness: 260, damping: 26 });

  const rotateX = useTransform(smoothY, [0, 1], [intensity, -intensity]);
  const rotateY = useTransform(smoothX, [0, 1], [-intensity, intensity]);
  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);
  const glareAlpha = useTransform(smoothHover, [0, 1], [0, glareOpacity]);

  const glareBg = useMotionTemplate`radial-gradient(circle 240px at ${glareX} ${glareY}, rgba(255, 236, 179, ${glareAlpha}), transparent 75%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.pointerType === 'touch') return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    rawX.set(px);
    rawY.set(py);
    hovered.set(1);
  };

  const handlePointerLeave = () => {
    rawX.set(0.5);
    rawY.set(0.5);
    hovered.set(0);
  };

  if (asButton) {
    return (
      <div className="perspective-1000 w-full h-full">
        <motion.button
          ref={ref as unknown as React.RefObject<HTMLButtonElement>}
          type="button"
          disabled={buttonDisabled}
          onClick={onClick}
          onPointerMove={handlePointerMove as unknown as React.PointerEventHandler<HTMLButtonElement>}
          onPointerLeave={handlePointerLeave}
          whileHover={!disabled && !buttonDisabled ? { scale: scaleOnHover } : undefined}
          whileTap={!disabled && !buttonDisabled ? { scale: 0.975 } : undefined}
          style={{
            ...style,
            rotateX: disabled ? 0 : rotateX,
            rotateY: disabled ? 0 : rotateY,
            transformStyle: 'preserve-3d',
          }}
          className={`relative w-full text-left ${className}`}
        >
          {children}
          {!disabled && (
            <motion.div
              aria-hidden="true"
              style={{ background: glareBg }}
              className="pointer-events-none absolute inset-0 rounded-[inherit] z-20"
            />
          )}
        </motion.button>
      </div>
    );
  }

  return (
    <div className="perspective-1000">
      <motion.div
        ref={ref}
        onClick={onClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        whileHover={!disabled ? { scale: scaleOnHover } : undefined}
        style={{
          ...style,
          rotateX: disabled ? 0 : rotateX,
          rotateY: disabled ? 0 : rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative ${className}`}
      >
        {children}
        {!disabled && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] z-20"
          />
        )}
      </motion.div>
    </div>
  );
};
