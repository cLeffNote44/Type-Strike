// ── ScreenEffects — shake, flash, glow, vignette ──

export class ScreenEffects {
  // Screen shake
  private shakeIntensity = 0;
  private shakeDuration = 0;
  shakeOffsetX = 0;
  shakeOffsetY = 0;

  // Flash overlay
  private flashColor = '#ffffff';
  private flashAlpha = 0;
  private flashDecay = 0;

  // Combo glow (radial glow from center)
  private comboGlowAlpha = 0;
  private comboGlowColor = '#fbbf24';

  // Danger vignette
  private vignetteAlpha = 0;

  shake(intensity: number, duration: number) {
    this.shakeIntensity = intensity;
    this.shakeDuration = duration;
  }

  flash(color: string, intensity: number) {
    this.flashColor = color;
    this.flashAlpha = intensity;
    this.flashDecay = intensity * 4; // fade speed
  }

  setComboGlow(multiplier: number) {
    this.comboGlowAlpha = multiplier > 1 ? (multiplier - 1) * 0.08 : 0;
  }

  setDangerVignette(hpPercent: number) {
    this.vignetteAlpha = hpPercent < 0.34 ? 0.4 * (1 - hpPercent / 0.34) : 0;
  }

  update(dt: number) {
    // Shake
    if (this.shakeDuration > 0) {
      this.shakeDuration -= dt;
      const t = this.shakeDuration > 0 ? this.shakeIntensity * (this.shakeDuration / 0.3) : 0;
      this.shakeOffsetX = (Math.random() - 0.5) * t * 2;
      this.shakeOffsetY = (Math.random() - 0.5) * t * 2;
    } else {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
    }

    // Flash decay
    if (this.flashAlpha > 0) {
      this.flashAlpha -= this.flashDecay * dt;
      if (this.flashAlpha < 0) this.flashAlpha = 0;
    }
  }

  /** Call before drawing game entities (applies shake transform) */
  applyPreEffects(ctx: CanvasRenderingContext2D) {
    if (this.shakeOffsetX !== 0 || this.shakeOffsetY !== 0) {
      ctx.translate(this.shakeOffsetX, this.shakeOffsetY);
    }
  }

  /** Call after drawing game entities (overlays) */
  drawPostEffects(ctx: CanvasRenderingContext2D, width: number, height: number, cx: number, cy: number) {
    // Combo glow
    if (this.comboGlowAlpha > 0) {
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.5);
      gradient.addColorStop(0, `${this.comboGlowColor}${Math.round(this.comboGlowAlpha * 255).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }

    // Flash overlay
    if (this.flashAlpha > 0) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }

    // Danger vignette
    if (this.vignetteAlpha > 0) {
      const gradient = ctx.createRadialGradient(cx, cy, width * 0.3, cx, cy, width * 0.7);
      gradient.addColorStop(0, 'transparent');
      gradient.addColorStop(1, `rgba(200, 0, 0, ${this.vignetteAlpha})`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
  }
}
