// Lightweight Web Audio API studio synth pulse so unmuting a reel provides
// subtle, studio-grade rhythmic audio feedback with zero external audio dependencies.

class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private intervalId: number | null = null;
  private activeId: string | null = null;

  public start(reelId: string, bpm: number): void {
    if (typeof window === 'undefined') return;
    if (this.activeId === reelId) return;

    this.stop();
    this.activeId = reelId;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      const beatMs = Math.max(320, Math.round((60 / Math.max(80, bpm)) * 1000));
      let step = 0;

      const triggerPulse = () => {
        if (!this.ctx || this.ctx.state !== 'running') return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const notes = [110, 146.83, 164.81, 220];
        const freq = notes[step % notes.length];
        step += 1;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.035, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
      };

      triggerPulse();
      this.intervalId = window.setInterval(triggerPulse, beatMs);
    } catch {
      // Gracefully no-op in headless or restricted autoplay environments
    }
  }

  public stop(): void {
    this.activeId = null;
    if (this.intervalId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

export const studioAudio = new StudioAudioEngine();
