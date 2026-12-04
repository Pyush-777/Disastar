/**
 * Zero-dependency Web Audio API synthesizer for HAMSTER.
 */
class HamsterAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.adAlarmNodes = null;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.adAlarmNodes && this.ctx) {
      this.adAlarmNodes.gain.gain.setTargetAtTime(muted ? 0 : this.adAlarmNodes.lastGain, this.ctx.currentTime, 0.03);
    }
  }

  /**
   * High-pitched dual-oscillator frequency sweep (1800Hz -> 2600Hz -> 2100Hz)
   */
  playHamsterSqueak() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';

    osc1.frequency.setValueAtTime(1800, now);
    osc1.frequency.linearRampToValueAtTime(2600, now + 0.06);
    osc1.frequency.linearRampToValueAtTime(2100, now + 0.14);

    osc2.frequency.setValueAtTime(1840, now);
    osc2.frequency.linearRampToValueAtTime(2650, now + 0.06);
    osc2.frequency.linearRampToValueAtTime(2130, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.17);
    osc2.stop(now + 0.17);
  }

  /**
   * Crisp short noise/square-wave impulse (8ms) for rotary dial ratchet ticks.
   */
  playRotaryClick() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(780, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.008);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.009);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.01);
  }

  /**
   * Filtered white-noise sweep on ballistic mortar launch.
   */
  playMortarWhoosh() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.24;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(300, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + duration);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration);
  }

  /**
   * Metallic chime on OTP digit lock (or discordant buzz on miss).
   */
  playMortarSpark(success = true) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (success) {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(1480, now + 0.12);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(110, now + 0.16);
    }

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.19);
  }

  /**
   * Low sawtooth pulse during Step 2's solar system meltdown.
   */
  playOrbitalAlarm(intensity = 1) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    const baseFreq = 75 + intensity * 25;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.linearRampToValueAtTime(baseFreq * 1.4, now + 0.15);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.19);
  }

  /**
   * Irritating dual-tone notification alert played when the user tries
   * to decrease a locked rating or clicks sarcastic footer traps.
   */
  playIrritatingNotification() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [880, 1174.66, 622.25, 932.33];
    notes.forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'square' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.linearRampToValueAtTime(freq * 0.92, t + 0.055);

      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.062);
    });
  }

  /**
   * Key betrayal buzz (PRD 4) for swapped keys, blocked @, or decoy Fix/Show clicks.
   */
  playKeyBetrayalBuzz() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.linearRampToValueAtTime(105, now + 0.11);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /**
   * High-pitched slide whistle / blip (520Hz -> 860Hz) on every checkbox dodge (PRD 3.3).
   */
  playDodgeChirp() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.13);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  /**
   * Upward chime as progress bar climbs toward 99%.
   */
  playProgressChime(stepIdx = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const base = 440 + stepIdx * 110;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.08);

    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  /**
   * Descending sad-trombone synth on 99% -> 45%/10% heartbreak crash (PRD 3.4).
   */
  playHeartbreakTrombone() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [
      { f1: 311.13, f2: 298, start: 0, dur: 0.16 },
      { f1: 293.66, f2: 280, start: 0.17, dur: 0.16 },
      { f1: 277.18, f2: 262, start: 0.34, dur: 0.16 },
      { f1: 261.63, f2: 196, start: 0.51, dur: 0.38 },
    ];
    notes.forEach(({ f1, f2, start, dur }) => {
      const t = now + start;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f1, t);
      osc.frequency.linearRampToValueAtTime(f2, t + dur);

      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    });
  }

  /**
   * High-volume continuous ad siren/buzz for #07 Fake Close + #03 Leaky Pump page.
   * Volume surges when Pump is pressed and decays as the pump leaks.
   */
  startAdAlarmLoop() {
    const ctx = this._ensureContext();
    if (!ctx || this.adAlarmNodes) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'square';
    osc1.frequency.setValueAtTime(480, now);
    osc2.frequency.setValueAtTime(512, now);

    // Irritating warble modulation
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(7.5, now);
    lfoGain.gain.setValueAtTime(55, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);
    lfoGain.connect(osc2.frequency);

    const initialGain = 0.16;
    gain.gain.setValueAtTime(this.muted ? 0 : initialGain, now);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    lfo.start(now);

    this.adAlarmNodes = { osc1, osc2, lfo, gain, lastGain: initialGain };
  }

  updateAdAlarmVolume(pumpPct) {
    if (!this.adAlarmNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(100, pumpPct));
    // High base volume when fake ad is open; surges even louder & higher-pitched when pumped
    const targetGain = 0.11 + (clamped / 100) * 0.17;
    const targetFreq = 460 + clamped * 5.2;
    this.adAlarmNodes.lastGain = targetGain;
    this.adAlarmNodes.gain.gain.setTargetAtTime(this.muted ? 0 : targetGain, now, 0.04);
    this.adAlarmNodes.osc1.frequency.setTargetAtTime(targetFreq, now, 0.04);
    this.adAlarmNodes.osc2.frequency.setTargetAtTime(targetFreq + 32, now, 0.04);
  }

  stopAdAlarmLoop() {
    if (!this.adAlarmNodes) return;
    try {
      this.adAlarmNodes.osc1.stop();
      this.adAlarmNodes.osc2.stop();
      this.adAlarmNodes.lfo.stop();
      this.adAlarmNodes.gain.disconnect();
    } catch {
      // ignore if already stopped
    }
    this.adAlarmNodes = null;
  }
}

export const audioEngine = new HamsterAudioEngine();
