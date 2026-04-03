// ── WordEntity — a word flying toward the ship ──

import { WordTier, TIER_COLORS } from '../../types/game';
import { MISTYPE_SPEED_MULTIPLIER, MISTYPE_SPEED_DURATION } from '../../data/constants';

let nextId = 0;

export class WordEntity {
  id: number;
  text: string;
  lettersTyped = '';
  lettersRemaining: string;
  angle: number;
  speed: number;
  baseSpeed: number;
  distanceFromCenter: number;
  tier: WordTier;
  isBoss: boolean;
  isTargeted = false;
  active = true;

  // Position (computed from angle + distance)
  x = 0;
  y = 0;

  // Visual state
  private speedBoostTimer = 0;
  private flashTimer = 0;

  constructor(
    text: string,
    angle: number,
    speed: number,
    distanceFromCenter: number,
    tier: WordTier,
    isBoss = false,
  ) {
    this.id = nextId++;
    this.text = text;
    this.lettersRemaining = text;
    this.angle = angle;
    this.speed = speed;
    this.baseSpeed = speed;
    this.distanceFromCenter = distanceFromCenter;
    this.tier = tier;
    this.isBoss = isBoss;
  }

  get isDestroyed(): boolean {
    return this.lettersRemaining.length === 0;
  }

  typeLetter(): string {
    const letter = this.lettersRemaining[0];
    this.lettersTyped += letter;
    this.lettersRemaining = this.lettersRemaining.slice(1);
    this.flashTimer = 0.15;
    return letter;
  }

  applyMistypePenalty() {
    this.speed = this.baseSpeed * MISTYPE_SPEED_MULTIPLIER;
    this.speedBoostTimer = MISTYPE_SPEED_DURATION;
  }

  update(dt: number, centerX: number, centerY: number, speedMultiplier = 1.0) {
    // Handle mistype speed boost decay
    if (this.speedBoostTimer > 0) {
      this.speedBoostTimer -= dt;
      if (this.speedBoostTimer <= 0) {
        this.speed = this.baseSpeed;
      }
    }

    // Move toward center
    this.distanceFromCenter -= this.speed * speedMultiplier * dt;

    // Compute world position
    this.x = centerX + Math.cos(this.angle) * this.distanceFromCenter;
    this.y = centerY + Math.sin(this.angle) * this.distanceFromCenter;

    // Flash timer
    if (this.flashTimer > 0) this.flashTimer -= dt;
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (!this.active) return;

    const color = TIER_COLORS[this.tier];
    const fontSize = this.isBoss ? 28 : 20;

    ctx.save();
    ctx.font = `bold ${fontSize}px 'Courier New', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Draw glow behind targeted word
    if (this.isTargeted) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 20;
    }

    // Draw typed letters (dimmed)
    if (this.lettersTyped.length > 0) {
      const typedWidth = ctx.measureText(this.lettersTyped).width;
      const fullWidth = ctx.measureText(this.text).width;
      const startX = this.x - fullWidth / 2;

      ctx.fillStyle = `${color}33`; // very faded
      ctx.textAlign = 'left';
      ctx.fillText(this.lettersTyped, startX, this.y);

      // Draw remaining letters (bright)
      ctx.fillStyle = this.flashTimer > 0 ? '#ffffff' : color;
      ctx.fillText(this.lettersRemaining, startX + typedWidth, this.y);
    } else {
      // No letters typed yet — draw full word
      ctx.fillStyle = color;
      ctx.fillText(this.text, this.x, this.y);
    }

    ctx.restore();
  }
}
