// ── StarField — parallax scrolling background stars ──

import { STAR_LAYERS } from '../../data/constants';
import { randomRange } from '../../utils/math';

interface Star {
  x: number;
  y: number;
  speed: number;
  size: number;
  alpha: number;
}

export class StarField {
  private stars: Star[] = [];
  private width = 0;
  private height = 0;

  init(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.stars = [];

    for (const layer of STAR_LAYERS) {
      for (let i = 0; i < layer.count; i++) {
        this.stars.push({
          x: randomRange(0, width),
          y: randomRange(0, height),
          speed: layer.speed,
          size: layer.size,
          alpha: layer.alpha * randomRange(0.5, 1.0),
        });
      }
    }
  }

  update(dt: number) {
    for (const star of this.stars) {
      // Slow drift (stars drift slightly for ambience)
      star.y += star.speed * dt * 10;
      if (star.y > this.height) {
        star.y = 0;
        star.x = randomRange(0, this.width);
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    for (const star of this.stars) {
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 210, 255, ${star.alpha})`;
      ctx.fill();
    }
  }
}
