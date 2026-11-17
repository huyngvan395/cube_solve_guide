// Synthesized Audio Effects using Web Audio API (Zero external assets required)

class SoundService {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // WCA 8-second inspection alert (double beep)
  playInspection8s() {
    const ctx = this.getContext();
    if (!ctx) return;
    this.beep(520, 0.12, 'sine', 0);
    this.beep(520, 0.12, 'sine', 0.16);
  }

  // WCA 12-second inspection warning (high alert)
  playInspection12s() {
    const ctx = this.getContext();
    if (!ctx) return;
    this.beep(780, 0.15, 'square', 0);
    this.beep(880, 0.2, 'square', 0.18);
  }

  // Timer Ready (Spacebar held > 0.3s)
  playTimerReady() {
    const ctx = this.getContext();
    if (!ctx) return;
    this.beep(660, 0.08, 'sine', 0);
  }

  // Timer Start
  playTimerStart() {
    const ctx = this.getContext();
    if (!ctx) return;
    this.beep(880, 0.06, 'triangle', 0);
  }

  // Split milestone hit
  playSplitClick() {
    const ctx = this.getContext();
    if (!ctx) return;
    this.beep(700, 0.05, 'triangle', 0);
  }

  // Timer Stop
  playTimerStop(isSub15 = false) {
    const ctx = this.getContext();
    if (!ctx) return;
    if (isSub15) {
      // Fanfare chord
      this.beep(523.25, 0.15, 'sine', 0); // C5
      this.beep(659.25, 0.15, 'sine', 0.1); // E5
      this.beep(783.99, 0.15, 'sine', 0.2); // G5
      this.beep(1046.5, 0.3, 'triangle', 0.3); // C6
    } else {
      this.beep(440, 0.1, 'sine', 0);
    }
  }

  // Quiz correct
  playCorrect() {
    const ctx = this.getContext();
    if (!ctx) return;
    this.beep(600, 0.08, 'sine', 0);
    this.beep(900, 0.14, 'sine', 0.09);
  }

  // Quiz wrong
  playWrong() {
    const ctx = this.getContext();
    if (!ctx) return;
    this.beep(280, 0.2, 'sawtooth', 0);
  }

  private beep(freq: number, duration: number, type: OscillatorType = 'sine', delay = 0) {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const startTime = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.12, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    } catch {
      // Ignore audio autoplay restrictions
    }
  }
}

export const sound = new SoundService();
