// ── Ship entity — sits at canvas center, rotates toward targeted word ──

import { SHIP_RADIUS, SHIP_ROTATION_SPEED } from '../../data/constants';
import { lerpAngle } from '../../utils/math';

export class Ship {
  x = 0;
  y = 0;
  rotation = -Math.PI / 2; // pointing up initially
  targetAngle = -Math.PI / 2;
  radius = SHIP_RADIUS;

  setPosition(cx: number, cy: number) {
    this.x = cx;
    this.y = cy;
  }

  setTarget(angle: number) {
    this.targetAngle = angle;
  }

  update(dt: number) {
    this.rotation = lerpAngle(this.rotation, this.targetAngle, SHIP_ROTATION_SPEED * dt);
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    // Ship body — a sleek triangle
    const r = this.radius;
    ctx.beginPath();
    ctx.moveTo(r, 0);                      // nose
    ctx.lineTo(-r * 0.7, -r * 0.6);        // top-left wing
    ctx.lineTo(-r * 0.4, 0);               // rear indent
    ctx.lineTo(-r * 0.7, r * 0.6);         // bottom-left wing
    ctx.closePath();

    // Glow effect
    ctx.shadowColor = '#60a5fa';
    ctx.shadowBlur = 15;
    ctx.fillStyle = '#1e3a5f';
    ctx.fill();

    // Outline
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cockpit dot
    ctx.beginPath();
    ctx.arc(r * 0.1, 0, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#93c5fd';
    ctx.fill();

    ctx.restore();
  }
}
