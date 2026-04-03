// ── Game balance constants ──

// Ship
export const SHIP_RADIUS = 20;
export const SHIP_COLLISION_RADIUS = 35;
export const SHIP_ROTATION_SPEED = 8; // radians per second

// Words
export const WORD_SPAWN_MARGIN = 50; // px outside canvas edge
export const WORD_MIN_ANGLE_SEPARATION = 0.5; // ~30 degrees in radians
export const MISTYPE_SPEED_MULTIPLIER = 1.5;
export const MISTYPE_SPEED_DURATION = 1.0; // seconds

// Scoring
export const BASE_SCORE_PER_LETTER = 10;
export const COMBO_MILESTONE_INTERVAL = 3; // combo / 3 = multiplier tier
export const MAX_MULTIPLIER = 5;

// Combo → power-up thresholds
export const POWERUP_THRESHOLDS = {
  slowmo: 5,
  shield: 10,
  chainLightning: 15,
  emp: 25,
} as const;

// Power-up durations
export const SLOWMO_DURATION = 5.0;
export const SLOWMO_FACTOR = 0.3;
export const SHIELD_HITS = 1;

// Health
export const MAX_HP = 3;

// WPM calculation
export const WPM_WINDOW_SECONDS = 15;

// HUD update rate
export const HUD_UPDATE_INTERVAL = 100; // ms (10Hz)

// Particles
export const MAX_PARTICLES = 500;

// Star field
export const STAR_LAYERS = [
  { count: 100, speed: 0.2, size: 1, alpha: 0.3 },
  { count: 50, speed: 0.5, size: 1.5, alpha: 0.5 },
  { count: 20, speed: 1.0, size: 2.5, alpha: 0.7 },
] as const;
