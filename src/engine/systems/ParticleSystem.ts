// ── ParticleSystem — object-pooled particle manager ──

import { Particle } from '../entities/Particle';
import { MAX_PARTICLES } from '../../data/constants';
import { randomRange } from '../../utils/math';

export class ParticleSystem {
  private pool: Particle[] = [];

  constructor() {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.pool.push(new Particle());
    }
  }

  private getParticle(): Particle | null {
    for (const p of this.pool) {
      if (!p.active) return p;
    }
    return null;
  }

  /** Burst of particles at a position */
  emit(
    x: number,
    y: number,
    count: number,
    color: string,
    options: {
      speedMin?: number;
      speedMax?: number;
      sizeMin?: number;
      sizeMax?: number;
      lifeMin?: number;
      lifeMax?: number;
      letter?: string;
    } = {},
  ) {
    const {
      speedMin = 50,
      speedMax = 200,
      sizeMin = 2,
      sizeMax = 5,
      lifeMin = 0.3,
      lifeMax = 0.8,
      letter,
    } = options;

    for (let i = 0; i < count; i++) {
      const p = this.getParticle();
      if (!p) break;

      const angle = randomRange(0, Math.PI * 2);
      const speed = randomRange(speedMin, speedMax);
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const life = randomRange(lifeMin, lifeMax);
      const size = randomRange(sizeMin, sizeMax);

      // Only the first particle gets the letter (if any)
      p.init(x, y, vx, vy, life, size, color, i === 0 ? letter ?? null : null);
    }
  }

  /** Ring expansion effect (for combo milestones) */
  emitRing(x: number, y: number, count: number, radius: number, color: string) {
    for (let i = 0; i < count; i++) {
      const p = this.getParticle();
      if (!p) break;

      const angle = (i / count) * Math.PI * 2;
      const speed = radius * 2;
      p.init(
        x, y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        0.6, 3, color,
      );
    }
  }

  update(dt: number) {
    for (const p of this.pool) {
      if (p.active) p.update(dt);
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    for (const p of this.pool) {
      if (p.active) p.draw(ctx);
    }
  }
}
