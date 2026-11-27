// Turkey Trot — tiny synthesized sounds. No audio files: every effect is an
// oscillator with a gain envelope, built lazily on the first user gesture.

const AudioSys = {
  ctx: null,
  muted: false,

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  tone(freq, dur, type, vol, slideTo) {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.1, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  },

  jump() {
    this.tone(300, 0.14, 'sine', 0.12, 540);
  },

  coin() {
    this.tone(880, 0.07, 'square', 0.05);
    setTimeout(() => this.tone(1318, 0.1, 'square', 0.05), 60);
  },

  hit() {
    this.tone(170, 0.22, 'sawtooth', 0.14, 60);
  },

  win() {
    [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => this.tone(f, 0.2, 'triangle', 0.12), i * 120));
  },

  lose() {
    [392, 330, 262, 175].forEach((f, i) =>
      setTimeout(() => this.tone(f, 0.22, 'triangle', 0.11), i * 130));
  },

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },
};
