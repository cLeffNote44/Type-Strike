// ── AudioManager — synthesized game audio via Web Audio API ──
//
// All sounds are generated procedurally — no asset files needed.
// The AudioContext is created lazily on first user interaction
// to comply with browser autoplay policies.

export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private _muted = false;
  private _volume = 0.5;

  /** Call on first user interaction (click/keypress) */
  init() {
    if (this.ctx) return;
    this.ctx = new AudioContext();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this._volume;
    this.masterGain.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 1.0;
    this.sfxGain.connect(this.masterGain);
  }

  private ensureContext() {
    if (!this.ctx) this.init();
    if (this.ctx!.state === 'suspended') this.ctx!.resume();
  }

  get muted() { return this._muted; }
  set muted(v: boolean) {
    this._muted = v;
    if (this.masterGain) {
      this.masterGain.gain.value = v ? 0 : this._volume;
    }
  }

  get volume() { return this._volume; }
  set volume(v: number) {
    this._volume = v;
    if (this.masterGain && !this._muted) {
      this.masterGain.gain.value = v;
    }
  }

  // ── Sound Effects ──

  /** Keystroke — subtle space laser "pew" with pitch rising through the word */
  playKeystroke(letterIndex: number, totalLetters: number) {
    this.ensureContext();
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    // Pitch rises as you progress through the word (gives a sense of building)
    const progress = totalLetters > 1 ? letterIndex / (totalLetters - 1) : 0.5;

    // Layer 1: sine sweep high→low for the "pew" body
    const sweep = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweep.type = 'sine';
    const startFreq = 1400 + progress * 800;  // 1400→2200 Hz across the word
    sweep.frequency.setValueAtTime(startFreq, now);
    sweep.frequency.exponentialRampToValueAtTime(300 + progress * 200, now + 0.1);
    sweepGain.gain.setValueAtTime(0.07, now);
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    sweep.connect(sweepGain);
    sweepGain.connect(this.sfxGain!);
    sweep.start(now);
    sweep.stop(now + 0.1);

    // Layer 2: tiny filtered noise burst for "sizzle" attack
    const noiseLen = Math.floor(ctx.sampleRate * 0.04);
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const noiseData = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (noiseLen * 0.3));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 3000 + progress * 2000;
    noiseFilter.Q.value = 2;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.04, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.sfxGain!);
    noise.start(now);
  }

  /** Word destroyed — muffled explosion with sub-bass punch */
  playWordDestroyed(isBoss: boolean) {
    this.ensureContext();
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const duration = isBoss ? 0.45 : 0.25;

    // Layer 1: filtered noise burst for the explosion body
    const noiseLen = Math.floor(ctx.sampleRate * duration);
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const noiseData = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      noiseData[i] = (Math.random() * 2 - 1);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;

    // Low-pass filter that closes over time (boom → rumble)
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isBoss ? 1200 : 800, now);
    filter.frequency.exponentialRampToValueAtTime(100, now + duration);

    const noiseGain = ctx.createGain();
    const noiseVol = isBoss ? 0.12 : 0.08;
    noiseGain.gain.setValueAtTime(noiseVol, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain!);
    noise.start(now);

    // Layer 2: sub-bass sine drop for the "thump" feel
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(isBoss ? 100 : 80, now);
    sub.frequency.exponentialRampToValueAtTime(isBoss ? 30 : 25, now + duration * 0.8);
    const subVol = isBoss ? 0.14 : 0.09;
    subGain.gain.setValueAtTime(subVol, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.8);
    sub.connect(subGain);
    subGain.connect(this.sfxGain!);
    sub.start(now);
    sub.stop(now + duration);

    // Layer 3 (boss only): mid-frequency crackle for extra presence
    if (isBoss) {
      const crackle = ctx.createOscillator();
      const crackleGain = ctx.createGain();
      crackle.type = 'sawtooth';
      crackle.frequency.setValueAtTime(200, now);
      crackle.frequency.exponentialRampToValueAtTime(60, now + 0.35);
      const crackleFilter = ctx.createBiquadFilter();
      crackleFilter.type = 'lowpass';
      crackleFilter.frequency.value = 400;
      crackleGain.gain.setValueAtTime(0.06, now);
      crackleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      crackle.connect(crackleFilter);
      crackleFilter.connect(crackleGain);
      crackleGain.connect(this.sfxGain!);
      crackle.start(now);
      crackle.stop(now + 0.35);
    }
  }

  /** Mistype — harsh buzzer */
  playMistype() {
    this.ensureContext();
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = 150;

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.sfxGain!);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Ship takes damage — deep impact thud */
  playDamage() {
    this.ensureContext();
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    // Impact noise
    const bufferSize = ctx.sampleRate * 0.3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.1));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.25, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    // Low-pass filter for bassy impact
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 300;

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain!);
    noise.start(now);

    // Sub bass
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(60, now);
    sub.frequency.exponentialRampToValueAtTime(30, now + 0.3);
    subGain.gain.setValueAtTime(0.3, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    sub.connect(subGain);
    subGain.connect(this.sfxGain!);
    sub.start(now);
    sub.stop(now + 0.3);
  }

  /** Combo milestone — ascending chime chord */
  playComboMilestone(multiplier: number) {
    this.ensureContext();
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    // Play a chord that gets higher with multiplier
    const baseFreq = 400 + multiplier * 100;
    const notes = [baseFreq, baseFreq * 1.25, baseFreq * 1.5];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.1, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + i * 0.08);
      osc.stop(now + 0.5);
    });
  }

  /** Power-up activated — whoosh sweep */
  playPowerUp() {
    this.ensureContext();
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(2000, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.5);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc.connect(gain);
    gain.connect(this.sfxGain!);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  /** Power-up earned — brief sparkle notification */
  playPowerUpEarned() {
    this.ensureContext();
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    [800, 1000, 1200].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.08, now + i * 0.06 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.15);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.15);
    });
  }

  /** Proximity warning — pulsing tone when word is close to ship */
  playWarning() {
    this.ensureContext();
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = 440;

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.sfxGain!);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  /** Game over — descending doom tone */
  playGameOver() {
    this.ensureContext();
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 1.5);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    // Low-pass to smooth the sawtooth
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, now);
    filter.frequency.exponentialRampToValueAtTime(200, now + 1.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain!);
    osc.start(now);
    osc.stop(now + 1.5);
  }

  /** Wave cleared — triumphant fanfare */
  playWaveCleared() {
    this.ensureContext();
    const ctx = this.ctx!;
    const now = ctx.currentTime;

    const notes = [523, 659, 784, 1047]; // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      const start = now + i * 0.1;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.08, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  }

  destroy() {
    this.ctx?.close();
    this.ctx = null;
  }
}
