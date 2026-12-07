class SoundEngine {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    delay = 0,
    gainLevel = 0.12,
    enabled = true
  ) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainLevel, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playMoveX(enabled: boolean) {
    this.playTone(523.25, 0.11, 'triangle', 0, 0.13, enabled);
  }

  playMoveO(enabled: boolean) {
    this.playTone(392.0, 0.11, 'sine', 0, 0.13, enabled);
  }

  playWin(enabled: boolean) {
    this.playTone(523.25, 0.14, 'triangle', 0, 0.15, enabled);
    this.playTone(659.25, 0.14, 'triangle', 0.11, 0.15, enabled);
    this.playTone(783.99, 0.25, 'triangle', 0.22, 0.17, enabled);
  }

  playDraw(enabled: boolean) {
    this.playTone(349.23, 0.14, 'sine', 0, 0.11, enabled);
    this.playTone(311.13, 0.2, 'sine', 0.14, 0.11, enabled);
  }

  playClick(enabled: boolean) {
    this.playTone(640, 0.05, 'sine', 0, 0.06, enabled);
  }
}

export const soundFx = new SoundEngine();
