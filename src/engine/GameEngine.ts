// ── GameEngine — the main game loop orchestrator ──

import { Ship } from './entities/Ship';
import { WordEntity } from './entities/WordEntity';
import { InputHandler } from './InputHandler';
import { ParticleSystem } from './systems/ParticleSystem';
import { StarField } from './systems/StarField';
import { ScreenEffects } from './systems/ScreenEffects';
import { ScoringSystem } from './systems/ScoringSystem';
import { WaveSystem } from './systems/WaveSystem';
import { AudioManager } from './audio/AudioManager';
import { EventBus } from '../types/events';
import { GameMode, PowerUpType, TIER_COLORS, type HUDState } from '../types/game';
import {
  MAX_HP,
  SHIP_COLLISION_RADIUS,
  HUD_UPDATE_INTERVAL,
  SLOWMO_DURATION,
  SLOWMO_FACTOR,
} from '../data/constants';
import { angleBetween } from '../utils/math';

export class GameEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private animFrameId = 0;
  private lastTimestamp = 0;
  private running = false;
  private paused = false;

  // Center of canvas
  private cx = 0;
  private cy = 0;

  // Entities
  private ship = new Ship();
  private words: WordEntity[] = [];

  // Systems
  private input = new InputHandler();
  private particles = new ParticleSystem();
  private starField = new StarField();
  private screenEffects = new ScreenEffects();
  private scoring = new ScoringSystem();
  private waveSystem = new WaveSystem();
  private audio = new AudioManager();

  // Game state
  private hp = MAX_HP;
  private maxHp = MAX_HP;
  private gameMode: GameMode = GameMode.Classic;
  private timeAlive = 0;
  private waveTransitionTimer = 0;
  private waveBannerTimer = 0;
  private waveBannerText = '';

  // Power-ups
  private powerUpInventory: Record<PowerUpType, number> = {
    [PowerUpType.SlowMo]: 0,
    [PowerUpType.Shield]: 0,
    [PowerUpType.ChainLightning]: 0,
    [PowerUpType.EMP]: 0,
  };
  private activePowerUp: PowerUpType | null = null;
  private powerUpTimer = 0;
  private speedMultiplier = 1.0;

  // HUD throttle
  private hudTimer = 0;
  // Warning sound throttle
  private warningTimer = 0;

  // Event bus (shared with React)
  readonly eventBus: EventBus;

  constructor(eventBus: EventBus) {
    this.eventBus = eventBus;
    this.setupEventListeners();
  }

  private setupEventListeners() {
    this.eventBus.on('powerup:earned', ({ type }) => {
      this.powerUpInventory[type]++;
      this.audio.playPowerUpEarned();
    });

    this.eventBus.on('letter:destroyed', ({ letter, x, y, tier }) => {
      // Audio
      const targeted = this.words.find(w => w.isTargeted);
      if (targeted) {
        this.audio.playKeystroke(targeted.lettersTyped.length - 1, targeted.text.length);
      }
      // Letter shatter particles
      const color = TIER_COLORS[tier as keyof typeof TIER_COLORS] ?? '#ffffff';
      this.particles.emit(x, y, 6, color, {
        speedMin: 60,
        speedMax: 180,
        sizeMin: 14,
        sizeMax: 20,
        lifeMin: 0.3,
        lifeMax: 0.6,
        letter,
      });
    });

    this.eventBus.on('word:destroyed', ({ isBoss }) => {
      this.audio.playWordDestroyed(isBoss);
    });

    this.eventBus.on('mistype', () => {
      this.audio.playMistype();
    });

    this.eventBus.on('combo:milestone', ({ multiplier }) => {
      this.audio.playComboMilestone(multiplier);
    });

    this.eventBus.on('damage:taken', () => {
      this.audio.playDamage();
    });

    this.eventBus.on('wave:cleared', () => {
      this.audio.playWaveCleared();
    });

    this.eventBus.on('powerup:activated', () => {
      this.audio.playPowerUp();
    });

    this.eventBus.on('game:over', () => {
      this.audio.playGameOver();
    });
  }

  attach(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.resize();
  }

  resize() {
    if (!this.canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx!.scale(dpr, dpr);
    this.cx = rect.width / 2;
    this.cy = rect.height / 2;
    this.ship.setPosition(this.cx, this.cy);
    this.starField.init(rect.width, rect.height);
  }

  start(mode: GameMode, customWords?: string[]) {
    // Initialize audio on first user-initiated start (satisfies autoplay policy)
    this.audio.init();

    this.gameMode = mode;
    this.hp = MAX_HP;
    this.maxHp = MAX_HP;
    this.timeAlive = 0;
    this.words = [];
    this.scoring.reset();
    this.waveTransitionTimer = 0;
    this.speedMultiplier = 1.0;
    this.activePowerUp = null;
    this.powerUpTimer = 0;
    this.powerUpInventory = {
      [PowerUpType.SlowMo]: 0,
      [PowerUpType.Shield]: 0,
      [PowerUpType.ChainLightning]: 0,
      [PowerUpType.EMP]: 0,
    };

    this.waveSystem.init(mode, customWords);
    this.waveSystem.startNextWave();
    this.showWaveBanner(this.waveSystem.wave);
    this.eventBus.emit('wave:started', { wave: this.waveSystem.wave });

    this.running = true;
    this.paused = false;
    this.lastTimestamp = performance.now();
    this.loop(this.lastTimestamp);
  }

  pause() {
    this.paused = true;
  }

  resume() {
    if (!this.paused) return;
    this.paused = false;
    this.lastTimestamp = performance.now();
    this.loop(this.lastTimestamp);
  }

  stop() {
    this.running = false;
    this.paused = false;
    cancelAnimationFrame(this.animFrameId);
  }

  usePowerUp(type: PowerUpType) {
    if (this.powerUpInventory[type] <= 0) return;
    this.powerUpInventory[type]--;

    switch (type) {
      case PowerUpType.SlowMo:
        this.activePowerUp = PowerUpType.SlowMo;
        this.powerUpTimer = SLOWMO_DURATION;
        this.speedMultiplier = SLOWMO_FACTOR;
        this.eventBus.emit('powerup:activated', { type });
        break;

      case PowerUpType.Shield:
        this.activePowerUp = PowerUpType.Shield;
        this.powerUpTimer = 999; // lasts until hit
        this.eventBus.emit('powerup:activated', { type });
        break;

      case PowerUpType.EMP:
        // Destroy all active words
        for (const word of this.words) {
          if (word.active) {
            this.particles.emit(word.x, word.y, 10, TIER_COLORS[word.tier]);
            word.active = false;
            word.isTargeted = false;
          }
        }
        this.screenEffects.flash('#ffffff', 0.5);
        this.screenEffects.shake(12, 0.4);
        this.eventBus.emit('powerup:activated', { type });
        break;

      case PowerUpType.ChainLightning:
        // Remove current letter from all words — handled in next input flush
        // For now, flash effect
        this.eventBus.emit('powerup:activated', { type });
        // TODO: implement chain lightning in input processing
        break;
    }
  }

  private showWaveBanner(wave: number) {
    this.waveBannerText = `WAVE ${wave}`;
    this.waveBannerTimer = 2.0;
  }

  setMuted(muted: boolean) {
    this.audio.muted = muted;
  }

  setVolume(volume: number) {
    this.audio.volume = volume;
  }

  destroy() {
    this.stop();
    this.input.destroy();
    this.audio.destroy();
  }

  // ── Main Game Loop ──

  private loop = (timestamp: number) => {
    if (!this.running) return;
    if (this.paused) return;

    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
    this.lastTimestamp = timestamp;

    this.update(dt);
    this.render();

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  // ── Update Phase ──

  private update(dt: number) {
    this.timeAlive += dt;

    // 1. Input processing
    const inputResult = this.input.flush(this.words, this.cx, this.cy, this.eventBus);

    // Update scoring
    for (let i = 0; i < inputResult.lettersTyped; i++) {
      this.scoring.onLetterTyped();
    }
    for (let i = 0; i < inputResult.mistakes; i++) {
      this.scoring.onMistype();
    }
    for (const word of inputResult.wordsCompleted) {
      this.scoring.onWordCompleted(word, this.eventBus);

      // Visual feedback
      const color = TIER_COLORS[word.tier];
      this.particles.emit(word.x, word.y, word.isBoss ? 40 : 15, color, {
        speedMin: 80,
        speedMax: 250,
        lifeMin: 0.4,
        lifeMax: word.isBoss ? 1.2 : 0.8,
      });
      if (word.isBoss) {
        this.screenEffects.shake(10, 0.4);
        this.screenEffects.flash('#ffffff', 0.3);
      }
    }

    // Mistype visual feedback
    if (inputResult.mistakes > 0) {
      this.screenEffects.shake(3, 0.15);
    }

    // 2. Ship rotation toward targeted word
    const targeted = this.words.find(w => w.active && w.isTargeted);
    if (targeted) {
      const angle = angleBetween(this.cx, this.cy, targeted.x, targeted.y);
      this.ship.setTarget(angle);
    }
    this.ship.update(dt);

    // 3. Power-up timer
    if (this.activePowerUp && this.powerUpTimer > 0) {
      this.powerUpTimer -= dt;
      if (this.powerUpTimer <= 0) {
        const expiredType = this.activePowerUp;
        this.activePowerUp = null;
        this.speedMultiplier = 1.0;
        this.eventBus.emit('powerup:expired', { type: expiredType });
      }
    }

    // 4. Wave system — spawn new words
    const rect = this.canvas!.getBoundingClientRect();
    const newWord = this.waveSystem.update(dt, this.words, rect.width, rect.height);
    if (newWord) {
      this.words.push(newWord);
    }

    // Check wave transitions
    if (!this.waveSystem.waveActive && !this.waveSystem.allWavesComplete) {
      this.waveTransitionTimer += dt;
      if (this.waveTransitionTimer >= 2.0) {
        this.waveTransitionTimer = 0;
        this.eventBus.emit('wave:cleared', { wave: this.waveSystem.wave });
        if (this.waveSystem.startNextWave()) {
          this.showWaveBanner(this.waveSystem.wave);
          this.eventBus.emit('wave:started', { wave: this.waveSystem.wave });
        }
      }
    }

    // 5. Update words
    this.warningTimer -= dt;
    for (const word of this.words) {
      if (!word.active) continue;
      word.update(dt, this.cx, this.cy, this.speedMultiplier);

      // Collision check
      if (word.distanceFromCenter <= SHIP_COLLISION_RADIUS) {
        this.onWordCollision(word);
      }
      // Proximity warning (within 100px)
      else if (word.distanceFromCenter < 100 && this.warningTimer <= 0) {
        this.audio.playWarning();
        this.warningTimer = 0.5; // max once per 0.5s
      }
    }

    // Clean up dead words
    this.words = this.words.filter(w => w.active);

    // 6. Particles, star field, effects, wave banner
    this.particles.update(dt);
    this.starField.update(dt);
    this.screenEffects.update(dt);
    if (this.waveBannerTimer > 0) this.waveBannerTimer -= dt;
    this.screenEffects.setComboGlow(this.scoring.multiplier);
    this.screenEffects.setDangerVignette(this.hp / this.maxHp);

    // 7. HUD update (throttled)
    this.hudTimer += dt * 1000;
    if (this.hudTimer >= HUD_UPDATE_INTERVAL) {
      this.hudTimer = 0;
      this.emitHUDUpdate();
    }

    // 8. Check game over (Classic: all waves + all words gone)
    if (this.waveSystem.allWavesComplete && this.words.filter(w => w.active).length === 0) {
      this.gameOver();
    }
  }

  private onWordCollision(word: WordEntity) {
    // Shield absorbs
    if (this.activePowerUp === PowerUpType.Shield) {
      this.activePowerUp = null;
      this.powerUpTimer = 0;
      this.speedMultiplier = 1.0;
      this.eventBus.emit('powerup:expired', { type: PowerUpType.Shield });
      this.particles.emit(word.x, word.y, 15, '#60a5fa');
      word.active = false;
      word.isTargeted = false;
      return;
    }

    const damage = word.isBoss ? 2 : 1;
    this.hp = Math.max(0, this.hp - damage);
    word.active = false;
    word.isTargeted = false;

    this.eventBus.emit('word:collision', {
      word: word.text,
      lettersRemaining: word.lettersRemaining.length,
    });
    this.eventBus.emit('damage:taken', { hp: this.hp, maxHp: this.maxHp });

    // Visual feedback
    this.screenEffects.shake(8, 0.3);
    this.screenEffects.flash('#ff0000', 0.3);
    this.particles.emit(this.cx, this.cy, 20, '#ff4444', {
      speedMin: 100,
      speedMax: 300,
    });

    // Reset power-up thresholds on damage
    this.scoring.resetThresholds();

    if (this.hp <= 0) {
      this.gameOver();
    }
  }

  private gameOver() {
    this.running = false;
    cancelAnimationFrame(this.animFrameId);

    this.eventBus.emit('game:over', {
      score: this.scoring.score,
      combo: this.scoring.combo,
      maxCombo: this.scoring.maxCombo,
      multiplier: this.scoring.multiplier,
      wpm: this.scoring.wpm,
      accuracy: this.scoring.accuracy,
      wordsDestroyed: this.scoring.wordsDestroyed,
      lettersTyped: this.scoring.totalLettersTyped,
      mistakes: this.scoring.totalMistakes,
      wave: this.waveSystem.wave,
      timeAlive: this.timeAlive,
    });
  }

  private emitHUDUpdate() {
    const hudState: HUDState = {
      score: this.scoring.score,
      combo: this.scoring.combo,
      multiplier: this.scoring.multiplier,
      hp: this.hp,
      maxHp: this.maxHp,
      wpm: this.scoring.wpm,
      accuracy: Math.round(this.scoring.accuracy * 10) / 10,
      wave: this.waveSystem.wave,
      activeWord: this.words.find(w => w.isTargeted)?.text ?? null,
      powerUps: { ...this.powerUpInventory },
      activePowerUp: this.activePowerUp,
    };
    this.eventBus.emit('hud:updated', hudState);
  }

  // ── Render Phase ──

  private render() {
    const ctx = this.ctx!;
    const rect = this.canvas!.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    ctx.save();

    // Clear
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, w, h);

    // Pre-effects (screen shake)
    this.screenEffects.applyPreEffects(ctx);

    // Background
    this.starField.draw(ctx);

    // Targeting laser
    const targeted = this.words.find(w => w.active && w.isTargeted);
    if (targeted) {
      this.drawLaser(ctx, targeted);
    }

    // Words
    for (const word of this.words) {
      if (word.active) word.draw(ctx);
    }

    // Ship
    this.ship.draw(ctx);

    // Particles (on top of everything)
    this.particles.draw(ctx);

    // Post-effects (flash, glow, vignette)
    ctx.restore();
    this.screenEffects.drawPostEffects(ctx, w, h, this.cx, this.cy);

    // Wave banner overlay
    if (this.waveBannerTimer > 0) {
      const alpha = this.waveBannerTimer > 1.5
        ? (2.0 - this.waveBannerTimer) * 2   // fade in over 0.5s
        : Math.min(1, this.waveBannerTimer);  // fade out over 1s
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 48px "Courier New", monospace';
      ctx.fillStyle = '#60a5fa';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#60a5fa';
      ctx.shadowBlur = 30;
      ctx.fillText(this.waveBannerText, this.cx, this.cy - 80);
      ctx.restore();
    }
  }

  private drawLaser(ctx: CanvasRenderingContext2D, target: WordEntity) {
    const color = TIER_COLORS[target.tier];
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.3 + Math.sin(performance.now() / 200) * 0.1;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = -performance.now() / 50;
    ctx.beginPath();
    ctx.moveTo(this.cx, this.cy);
    ctx.lineTo(target.x, target.y);
    ctx.stroke();
    ctx.restore();
  }
}
