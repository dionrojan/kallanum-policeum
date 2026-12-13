// Synthesized lightweight Web Audio API sound effects (no external audio assets required)
class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem('kp_muted') === 'true';
    } catch {
      this.muted = false;
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    try {
      localStorage.setItem('kp_muted', String(muted));
    } catch {
      // ignore
    }
  }

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  playFlip() {
    const ctx = this.getCtx();
    if (!ctx) return;
    this.tone(ctx, 440, 0.08, 'triangle', 0.12);
    setTimeout(() => this.tone(ctx, 660, 0.12, 'sine', 0.12), 70);
  }

  playSuccess() {
    const ctx = this.getCtx();
    if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      setTimeout(() => this.tone(ctx, freq, 0.18, 'triangle', 0.14), i * 85);
    });
  }

  playFail() {
    const ctx = this.getCtx();
    if (!ctx) return;
    [330, 277.18, 220].forEach((freq, i) => {
      setTimeout(() => this.tone(ctx, freq, 0.22, 'sawtooth', 0.09), i * 120);
    });
  }

  playTick() {
    const ctx = this.getCtx();
    if (!ctx) return;
    this.tone(ctx, 880, 0.04, 'sine', 0.06);
  }

  private tone(
    ctx: AudioContext,
    freq: number,
    duration: number,
    type: OscillatorType,
    gainVal: number,
  ) {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // ignore audio failures
    }
  }
}

export const soundFX = new SoundEngine();
