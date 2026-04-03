// ── Core game types ──

export enum GameScreen {
  MainMenu = 'mainMenu',
  ModeSelect = 'modeSelect',
  CustomText = 'customText',
  Settings = 'settings',
  HighScores = 'highScores',
  Playing = 'playing',
  Paused = 'paused',
  GameOver = 'gameOver',
}

export enum GameMode {
  Classic = 'classic',
  Survival = 'survival',
  Custom = 'custom',
}

export enum WordTier {
  Easy = 'easy',
  Medium = 'medium',
  Hard = 'hard',
  Boss = 'boss',
}

export enum PowerUpType {
  SlowMo = 'slowmo',
  Shield = 'shield',
  ChainLightning = 'chainLightning',
  EMP = 'emp',
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface IEntity {
  id: number;
  x: number;
  y: number;
  active: boolean;
  update(dt: number): void;
  destroy(): void;
}

export interface WordState {
  text: string;
  lettersRemaining: string;
  lettersTyped: string;
  angle: number;
  speed: number;
  baseSpeed: number;
  distanceFromCenter: number;
  tier: WordTier;
  isTargeted: boolean;
  isBoss: boolean;
}

export interface GameStats {
  score: number;
  combo: number;
  maxCombo: number;
  multiplier: number;
  wpm: number;
  accuracy: number;
  wordsDestroyed: number;
  lettersTyped: number;
  mistakes: number;
  wave: number;
  timeAlive: number;
}

export interface HUDState {
  score: number;
  combo: number;
  multiplier: number;
  hp: number;
  maxHp: number;
  wpm: number;
  accuracy: number;
  wave: number;
  activeWord: string | null;
  powerUps: PowerUpInventory;
  activePowerUp: PowerUpType | null;
}

export interface PowerUpInventory {
  [PowerUpType.SlowMo]: number;
  [PowerUpType.Shield]: number;
  [PowerUpType.ChainLightning]: number;
  [PowerUpType.EMP]: number;
}

export const TIER_COLORS: Record<WordTier, string> = {
  [WordTier.Easy]: '#4ade80',     // green
  [WordTier.Medium]: '#facc15',   // yellow
  [WordTier.Hard]: '#f87171',     // red
  [WordTier.Boss]: '#c084fc',     // purple
};

export const DIFFICULTY_BONUS: Record<WordTier, number> = {
  [WordTier.Easy]: 1.0,
  [WordTier.Medium]: 1.5,
  [WordTier.Hard]: 2.0,
  [WordTier.Boss]: 5.0,
};
