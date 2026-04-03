// ── ScoringSystem — score, combo, multiplier, WPM, accuracy ──

import { WordEntity } from '../entities/WordEntity';
import {
  BASE_SCORE_PER_LETTER,
  COMBO_MILESTONE_INTERVAL,
  MAX_MULTIPLIER,
  WPM_WINDOW_SECONDS,
  POWERUP_THRESHOLDS,
} from '../../data/constants';
import { DIFFICULTY_BONUS, PowerUpType } from '../../types/game';
import { EventBus } from '../../types/events';
import { clamp } from '../../utils/math';

export class ScoringSystem {
  score = 0;
  combo = 0;
  maxCombo = 0;
  multiplier = 1;
  totalLettersTyped = 0;
  totalMistakes = 0;
  wordsDestroyed = 0;
  private perfectWord = true; // tracking current word accuracy

  // WPM: rolling window of character timestamps
  private charTimestamps: number[] = [];

  // Power-up tracking: which thresholds have been earned this life
  private earnedThresholds = new Set<string>();

  get accuracy(): number {
    const total = this.totalLettersTyped + this.totalMistakes;
    return total === 0 ? 100 : (this.totalLettersTyped / total) * 100;
  }

  get wpm(): number {
    const now = performance.now();
    const windowStart = now - WPM_WINDOW_SECONDS * 1000;
    // Prune old timestamps
    this.charTimestamps = this.charTimestamps.filter(t => t > windowStart);
    const chars = this.charTimestamps.length;
    const words = chars / 5; // standard WPM: 5 chars = 1 word
    const minutes = WPM_WINDOW_SECONDS / 60;
    return Math.round(words / minutes);
  }

  onLetterTyped() {
    this.totalLettersTyped++;
    this.charTimestamps.push(performance.now());
  }

  onMistype() {
    this.totalMistakes++;
    this.perfectWord = false;
    this.combo = 0;
    this.multiplier = 1;
  }

  onWordCompleted(word: WordEntity, eventBus: EventBus): number {
    this.wordsDestroyed++;

    // Combo: only increments if no mistakes during this word
    if (this.perfectWord) {
      this.combo++;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    }
    this.perfectWord = true; // reset for next word

    // Multiplier
    this.multiplier = clamp(Math.floor(this.combo / COMBO_MILESTONE_INTERVAL) + 1, 1, MAX_MULTIPLIER);

    // Score
    const bonus = DIFFICULTY_BONUS[word.tier];
    const points = word.text.length * BASE_SCORE_PER_LETTER * this.multiplier * bonus;
    this.score += Math.round(points);

    // Check combo milestones for power-ups
    this.checkPowerUpThresholds(eventBus);

    // Emit combo milestone event
    if (this.combo > 0 && this.combo % COMBO_MILESTONE_INTERVAL === 0) {
      eventBus.emit('combo:milestone', { combo: this.combo, multiplier: this.multiplier });
    }

    return Math.round(points);
  }

  private checkPowerUpThresholds(eventBus: EventBus) {
    const thresholds = [
      { combo: POWERUP_THRESHOLDS.slowmo, type: PowerUpType.SlowMo },
      { combo: POWERUP_THRESHOLDS.shield, type: PowerUpType.Shield },
      { combo: POWERUP_THRESHOLDS.chainLightning, type: PowerUpType.ChainLightning },
      { combo: POWERUP_THRESHOLDS.emp, type: PowerUpType.EMP },
    ];

    for (const { combo, type } of thresholds) {
      if (this.combo >= combo && !this.earnedThresholds.has(type)) {
        this.earnedThresholds.add(type);
        eventBus.emit('powerup:earned', { type });
      }
    }
  }

  /** Reset earned thresholds (call when player takes damage) */
  resetThresholds() {
    this.earnedThresholds.clear();
  }

  reset() {
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.multiplier = 1;
    this.totalLettersTyped = 0;
    this.totalMistakes = 0;
    this.wordsDestroyed = 0;
    this.perfectWord = true;
    this.charTimestamps = [];
    this.earnedThresholds.clear();
  }
}
