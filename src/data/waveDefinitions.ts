// ── Wave definitions for Classic mode ──

import { WordTier } from '../types/game';

export interface WaveConfig {
  wave: number;
  wordCount: number;
  spawnInterval: number; // seconds between spawns
  baseSpeed: number;     // pixels per second
  tierWeights: Record<WordTier, number>; // probability weights (sum to 1)
  hasBoss: boolean;
}

export const WAVE_DEFINITIONS: WaveConfig[] = [
  { wave: 1,  wordCount: 6,  spawnInterval: 3.0, baseSpeed: 25,  tierWeights: { easy: 1.0, medium: 0, hard: 0, boss: 0 }, hasBoss: false },
  { wave: 2,  wordCount: 8,  spawnInterval: 2.8, baseSpeed: 28,  tierWeights: { easy: 0.8, medium: 0.2, hard: 0, boss: 0 }, hasBoss: false },
  { wave: 3,  wordCount: 10, spawnInterval: 2.5, baseSpeed: 30,  tierWeights: { easy: 0.6, medium: 0.4, hard: 0, boss: 0 }, hasBoss: false },
  { wave: 4,  wordCount: 10, spawnInterval: 2.3, baseSpeed: 33,  tierWeights: { easy: 0.5, medium: 0.4, hard: 0.1, boss: 0 }, hasBoss: false },
  { wave: 5,  wordCount: 12, spawnInterval: 2.0, baseSpeed: 35,  tierWeights: { easy: 0.3, medium: 0.5, hard: 0.2, boss: 0 }, hasBoss: true },
  { wave: 6,  wordCount: 14, spawnInterval: 2.0, baseSpeed: 38,  tierWeights: { easy: 0.2, medium: 0.5, hard: 0.3, boss: 0 }, hasBoss: false },
  { wave: 7,  wordCount: 16, spawnInterval: 1.8, baseSpeed: 40,  tierWeights: { easy: 0.2, medium: 0.4, hard: 0.4, boss: 0 }, hasBoss: false },
  { wave: 8,  wordCount: 18, spawnInterval: 1.6, baseSpeed: 43,  tierWeights: { easy: 0.1, medium: 0.4, hard: 0.5, boss: 0 }, hasBoss: false },
  { wave: 9,  wordCount: 18, spawnInterval: 1.5, baseSpeed: 45,  tierWeights: { easy: 0.1, medium: 0.3, hard: 0.6, boss: 0 }, hasBoss: false },
  { wave: 10, wordCount: 20, spawnInterval: 1.4, baseSpeed: 48,  tierWeights: { easy: 0.1, medium: 0.3, hard: 0.6, boss: 0 }, hasBoss: true },
  { wave: 11, wordCount: 22, spawnInterval: 1.3, baseSpeed: 50,  tierWeights: { easy: 0, medium: 0.3, hard: 0.7, boss: 0 }, hasBoss: false },
  { wave: 12, wordCount: 24, spawnInterval: 1.2, baseSpeed: 55,  tierWeights: { easy: 0, medium: 0.2, hard: 0.8, boss: 0 }, hasBoss: false },
  { wave: 13, wordCount: 26, spawnInterval: 1.1, baseSpeed: 58,  tierWeights: { easy: 0, medium: 0.2, hard: 0.8, boss: 0 }, hasBoss: true },
  { wave: 14, wordCount: 28, spawnInterval: 1.0, baseSpeed: 62,  tierWeights: { easy: 0, medium: 0.1, hard: 0.9, boss: 0 }, hasBoss: false },
  { wave: 15, wordCount: 30, spawnInterval: 0.9, baseSpeed: 68,  tierWeights: { easy: 0, medium: 0.1, hard: 0.9, boss: 0 }, hasBoss: true },
];
