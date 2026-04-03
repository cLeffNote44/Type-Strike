// ── WaveSystem — manages word spawning for Classic and Survival modes ──

import { WordEntity } from '../entities/WordEntity';
import { WordTier, GameMode } from '../../types/game';
import { WAVE_DEFINITIONS, type WaveConfig } from '../../data/waveDefinitions';
import { EASY_WORDS, MEDIUM_WORDS, HARD_WORDS, BOSS_WORDS } from '../../data/wordLists';
import { WORD_SPAWN_MARGIN } from '../../data/constants';
import { randomRange } from '../../utils/math';

export class WaveSystem {
  private mode: GameMode = GameMode.Classic;
  private customWords: string[] = [];
  private currentWave = 0;
  private wordsSpawned = 0;
  private wordsInWave = 0;
  private spawnTimer = 0;
  private waveConfig: WaveConfig | null = null;
  private recentAngles: number[] = [];
  private usedWords = new Set<string>();
  waveActive = false;
  allWavesComplete = false;

  // Survival mode state
  private survivalTime = 0;
  private survivalDifficulty = 0;

  init(mode: GameMode, customWords?: string[]) {
    this.mode = mode;
    this.customWords = customWords ?? [];
    this.currentWave = 0;
    this.wordsSpawned = 0;
    this.wordsInWave = 0;
    this.spawnTimer = 0;
    this.waveActive = false;
    this.allWavesComplete = false;
    this.recentAngles = [];
    this.usedWords.clear();
    this.survivalTime = 0;
    this.survivalDifficulty = 0;
  }

  get wave() { return this.currentWave; }

  startNextWave(): boolean {
    if (this.mode === GameMode.Classic) {
      this.currentWave++;
      if (this.currentWave > WAVE_DEFINITIONS.length) {
        this.allWavesComplete = true;
        return false;
      }
      this.waveConfig = WAVE_DEFINITIONS[this.currentWave - 1];
      this.wordsSpawned = 0;
      this.wordsInWave = this.waveConfig.wordCount;
      this.spawnTimer = 1.5; // brief delay before first spawn
      this.waveActive = true;
      return true;
    } else {
      // Survival / Custom: always active
      this.currentWave++;
      this.waveActive = true;
      return true;
    }
  }

  update(dt: number, activeWords: WordEntity[], canvasWidth: number, canvasHeight: number): WordEntity | null {
    if (!this.waveActive) return null;

    if (this.mode === GameMode.Survival || this.mode === GameMode.Custom) {
      this.survivalTime += dt;
      this.survivalDifficulty = Math.floor(this.survivalTime / 30); // ramp every 30s
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      if (this.mode === GameMode.Classic && this.waveConfig) {
        if (this.wordsSpawned < this.wordsInWave) {
          this.spawnTimer = this.waveConfig.spawnInterval;
          this.wordsSpawned++;
          return this.spawnWord(canvasWidth, canvasHeight, this.waveConfig);
        }
        // All words spawned — wave ends when all are destroyed
        if (activeWords.filter(w => w.active).length === 0) {
          this.waveActive = false;
        }
      } else {
        // Survival/Custom: continuous spawning
        const interval = Math.max(0.8, 2.5 - this.survivalDifficulty * 0.15);
        this.spawnTimer = interval;
        return this.spawnWordSurvival(canvasWidth, canvasHeight);
      }
    }

    return null;
  }

  private spawnWord(canvasW: number, canvasH: number, config: WaveConfig): WordEntity {
    const tier = this.pickTier(config);
    const text = this.pickWord(tier);
    const angle = this.pickAngle();
    const spawnDist = Math.max(canvasW, canvasH) / 2 + WORD_SPAWN_MARGIN;
    const isBoss = tier === WordTier.Boss;
    const speed = isBoss ? config.baseSpeed * 0.6 : config.baseSpeed;

    return new WordEntity(text, angle, speed, spawnDist, tier, isBoss);
  }

  private spawnWordSurvival(canvasW: number, canvasH: number): WordEntity {
    // Build synthetic config based on survival difficulty
    const diff = this.survivalDifficulty;
    const easyWeight = Math.max(0, 0.6 - diff * 0.1);
    const medWeight = Math.min(0.5, 0.3 + diff * 0.05);
    const hardWeight = Math.min(0.5, 0.1 + diff * 0.08);
    const total = easyWeight + medWeight + hardWeight;

    const config: WaveConfig = {
      wave: this.currentWave,
      wordCount: 999,
      spawnInterval: 2.0,
      baseSpeed: 28 + diff * 5,
      tierWeights: {
        easy: easyWeight / total,
        medium: medWeight / total,
        hard: hardWeight / total,
        boss: 0,
      },
      hasBoss: diff > 0 && diff % 3 === 0, // boss every 3 difficulty tiers
    };

    const tier = this.pickTier(config);
    const text = this.mode === GameMode.Custom
      ? this.pickCustomWord()
      : this.pickWord(tier);
    const angle = this.pickAngle();
    const spawnDist = Math.max(canvasW, canvasH) / 2 + WORD_SPAWN_MARGIN;
    const isBoss = tier === WordTier.Boss;
    const speed = isBoss ? config.baseSpeed * 0.6 : config.baseSpeed;

    return new WordEntity(text, angle, speed, spawnDist, tier, isBoss);
  }

  private pickTier(config: WaveConfig): WordTier {
    // Check for boss spawn
    if (config.hasBoss && this.wordsSpawned === config.wordCount) {
      return WordTier.Boss;
    }

    const r = Math.random();
    let cumulative = 0;
    for (const [tier, weight] of Object.entries(config.tierWeights)) {
      cumulative += weight;
      if (r <= cumulative) return tier as WordTier;
    }
    return WordTier.Easy;
  }

  private pickWord(tier: WordTier): string {
    const lists: Record<WordTier, string[]> = {
      [WordTier.Easy]: EASY_WORDS,
      [WordTier.Medium]: MEDIUM_WORDS,
      [WordTier.Hard]: HARD_WORDS,
      [WordTier.Boss]: BOSS_WORDS,
    };

    const list = lists[tier];
    // Try to avoid recently used words
    for (let i = 0; i < 10; i++) {
      const word = list[Math.floor(Math.random() * list.length)];
      if (!this.usedWords.has(word)) {
        this.usedWords.add(word);
        if (this.usedWords.size > 50) {
          const first = this.usedWords.values().next().value!;
          this.usedWords.delete(first);
        }
        return word;
      }
    }
    return list[Math.floor(Math.random() * list.length)];
  }

  private pickCustomWord(): string {
    if (this.customWords.length === 0) return 'default';
    return this.customWords[Math.floor(Math.random() * this.customWords.length)];
  }

  private pickAngle(): number {
    // Ensure minimum separation from recent spawns
    for (let attempt = 0; attempt < 20; attempt++) {
      const angle = randomRange(0, Math.PI * 2);
      const tooClose = this.recentAngles.some(a => {
        let diff = Math.abs(angle - a);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        return diff < 0.5;
      });
      if (!tooClose || attempt === 19) {
        this.recentAngles.push(angle);
        if (this.recentAngles.length > 3) this.recentAngles.shift();
        return angle;
      }
    }
    return randomRange(0, Math.PI * 2);
  }
}
