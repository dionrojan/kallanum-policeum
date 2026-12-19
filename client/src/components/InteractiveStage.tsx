import React from 'react';

interface Particle {
  baseX: number;
  baseY: number;
  baseZ: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  phase: number;
  hueType: 'blue' | 'indigo' | 'gold';
}

/**
 * Full-viewport 60fps 3D Particle Field inspired by antigravity.google:
 * - Sweeping 3D undulating particle stream + depth starfield in true perspective
 * - Smoothly tilts & rotates in 3D space with cursor movement
 * - Particles swirl, surge forward in Z-depth, and glow intensely around the cursor
 * - Click/tap triggers an expanding 3D shockwave ripple
 */
export const InteractiveStage: React.FC = () => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Generate 3D particle cloud: a dense flowing diagonal 3D wave ribbon + ambient depth stars
    const isMobile = width < 768;
    const count = isMobile ? 380 : 780;
    const particles: Particle[] = [];

    for (let i = 0; i < count; i++) {
      const inRibbon = i < count * 0.72;
      let bx: number;
      let by: number;
      let bz: number;

      if (inRibbon) {
        // Flowing diagonal 3D wave sheet across the viewport
        const t = (Math.random() - 0.5) * 2.2;
        const spread = (Math.random() - 0.5) * 520;
        bx = t * 560 + spread * 0.45;
        by = -t * 340 + (Math.random() - 0.5) * 420;
        bz = (Math.random() - 0.5) * 650;
      } else {
        // Outer ambient 3D starfield
        bx = (Math.random() - 0.5) * 1800;
        by = (Math.random() - 0.5) * 1150;
        bz = (Math.random() - 0.5) * 900;
      }

      const r = Math.random();
      const hueType: Particle['hueType'] =
        r > 0.87 ? 'gold' : r > 0.42 ? 'blue' : 'indigo';

      particles.push({
        baseX: bx,
        baseY: by,
        baseZ: bz,
        x: bx,
        y: by,
        z: bz,
        vx: 0,
        vy: 0,
        vz: 0,
        size: inRibbon ? 1.6 + Math.random() * 2.1 : 1.0 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        hueType,
      });
    }

    // Cursor & ripple state
    const pointer = {
      x: width * 0.5,
      y: height * 0.45,
      targetX: width * 0.5,
      targetY: height * 0.45,
      normX: 0,
      normY: 0,
      active: false,
      speed: 0,
    };

    const ripples: Array<{ x: number; y: number; radius: number; alpha: number }> = [];

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const dx = e.clientX - pointer.targetX;
      const dy = e.clientY - pointer.targetY;
      pointer.speed = Math.min(40, Math.hypot(dx, dy));
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 10,
        alpha: 1,
      });
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let rafId = 0;
    let time = 0;
    let rotY = 0;
    let rotX = 0;

    const renderFrame = () => {
      time += prefersReducedMotion ? 0.003 : 0.015;

      // Smooth cursor tracking
      pointer.x += (pointer.targetX - pointer.x) * 0.12;
      pointer.y += (pointer.targetY - pointer.y) * 0.12;
      pointer.speed *= 0.9;

      const targetNormX = pointer.active
        ? (pointer.x / Math.max(1, width) - 0.5) * 2
        : Math.sin(time * 0.4) * 0.25;
      const targetNormY = pointer.active
        ? (pointer.y / Math.max(1, height) - 0.5) * 2
        : Math.cos(time * 0.3) * 0.15;

      pointer.normX += (targetNormX - pointer.normX) * 0.06;
      pointer.normY += (targetNormY - pointer.normY) * 0.06;

      // Camera 3D tilt following cursor
      const targetRotY = pointer.normX * 0.42 + Math.sin(time * 0.25) * 0.08;
      const targetRotX = -pointer.normY * 0.3 + Math.cos(time * 0.2) * 0.06;
      rotY += (targetRotY - rotY) * 0.08;
      rotX += (targetRotX - rotX) * 0.08;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      // Update click ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        ripples[r].radius += 14;
        ripples[r].alpha *= 0.94;
        if (ripples[r].alpha < 0.03) {
          ripples.splice(r, 1);
        }
      }

      // Deep space background clear
      ctx.fillStyle = '#04060e';
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric radial aura behind cursor
      if (pointer.active) {
        const aura = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          320,
        );
        aura.addColorStop(0, 'rgba(59, 130, 246, 0.14)');
        aura.addColorStop(0.45, 'rgba(99, 102, 241, 0.06)');
        aura.addColorStop(1, 'rgba(4, 6, 14, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);
      }

      const fov = 720;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const interactionRadius = isMobile ? 130 : 210;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Gentle 3D undulating wave motion
        const waveX = Math.sin(time + p.phase + p.baseY * 0.004) * 18;
        const waveY = Math.cos(time * 0.9 + p.phase + p.baseX * 0.004) * 18;
        const waveZ = Math.sin(time * 1.1 + p.phase) * 26;

        const targetX = p.baseX + waveX;
        const targetY = p.baseY + waveY;
        const targetZ = p.baseZ + waveZ;

        // Spring back toward 3D wave position
        p.vx += (targetX - p.x) * 0.06;
        p.vy += (targetY - p.y) * 0.06;
        p.vz += (targetZ - p.z) * 0.06;

        // Rotate in 3D space
        const rx1 = p.x * cosY - p.z * sinY;
        const rz1 = p.z * cosY + p.x * sinY;
        const ry2 = p.y * cosX - rz1 * sinX;
        const rz2 = rz1 * cosX + p.y * sinX;

        const depth = fov + rz2 + 420;
        if (depth <= 40) continue;

        const scale = fov / depth;
        const sx = cx + rx1 * scale;
        const sy = cy + ry2 * scale;

        // Cursor 3D magnetic swirl & repulsion
        let cursorBoost = 0;
        if (pointer.active) {
          const dx = sx - pointer.x;
          const dy = sy - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < interactionRadius && dist > 0.1) {
            const force = (1 - dist / interactionRadius);
            cursorBoost = force;
            const push = force * (4.5 + pointer.speed * 0.25);
            // Push outward + slight vortex swirl + bring forward in Z
            const nx = dx / dist;
            const ny = dy / dist;
            p.vx += (nx * push - ny * push * 0.45) / Math.max(0.35, scale);
            p.vy += (ny * push + nx * push * 0.45) / Math.max(0.35, scale);
            p.vz -= force * 16;
          }
        }

        // Click/tap expanding 3D ripple force
        for (let r = 0; r < ripples.length; r++) {
          const rip = ripples[r];
          const dx = sx - rip.x;
          const dy = sy - rip.y;
          const dist = Math.hypot(dx, dy);
          const ringDiff = Math.abs(dist - rip.radius);
          if (ringDiff < 48 && dist > 0.1) {
            const f = (1 - ringDiff / 48) * rip.alpha;
            p.vx += (dx / dist) * f * 8;
            p.vy += (dy / dist) * f * 8;
            p.vz -= f * 24;
            cursorBoost = Math.max(cursorBoost, f);
          }
        }

        p.vx *= 0.86;
        p.vy *= 0.86;
        p.vz *= 0.86;
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        if (sx < -30 || sx > width + 30 || sy < -30 || sy > height + 30) {
          continue;
        }

        const radius = Math.max(0.6, p.size * scale * (1 + cursorBoost * 1.15));
        const depthAlpha = Math.min(0.95, Math.max(0.14, scale * 0.88));
        const alpha = Math.min(1, depthAlpha + cursorBoost * 0.45);

        // Stretch particle slightly along velocity (matches sleek antigravity dash/dot feel)
        const speedMag = Math.hypot(p.vx, p.vy);
        if (speedMag > 1.4 || cursorBoost > 0.25) {
          const angle = Math.atan2(p.vy, p.vx);
          const len = Math.min(14, radius * 2.2 + speedMag * 0.8);
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(angle);
          ctx.fillStyle =
            p.hueType === 'gold'
              ? `rgba(251, 191, 36, ${alpha})`
              : p.hueType === 'blue'
                ? `rgba(59, 130, 246, ${alpha})`
                : `rgba(129, 140, 248, ${alpha})`;
          ctx.beginPath();
          ctx.roundRect(-len * 0.5, -radius * 0.75, len, radius * 1.5, radius);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle =
            p.hueType === 'gold'
              ? `rgba(251, 191, 36, ${alpha * 0.9})`
              : p.hueType === 'blue'
                ? `rgba(59, 130, 246, ${alpha})`
                : `rgba(99, 102, 241, ${alpha * 0.92})`;
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
};
