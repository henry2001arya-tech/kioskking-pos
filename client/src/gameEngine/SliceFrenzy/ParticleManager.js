/**
 * ParticleManager.js
 * Wraps Phaser's particle emitter API with named, purpose-built bursts.
 * Every emitter created here is a one-shot burst that self-destructs
 * once its particles finish, so nothing lingers in the scene between rounds.
 */
export default class ParticleManager {
  constructor(scene) {
    this.scene = scene;
    this.activeEmitters = new Set();
  }

  _burst(textureKey, x, y, config) {
    const emitter = this.scene.add.particles(x, y, textureKey, {
      emitting: false,
      ...config,
    });
    this.activeEmitters.add(emitter);
    emitter.explode(config.quantity || 12);
    const lifespan = (config.lifespan && config.lifespan.max) || config.lifespan || 800;
    this.scene.time.delayedCall(lifespan + 100, () => {
      if (emitter && emitter.active) {
        emitter.destroy();
      }
      this.activeEmitters.delete(emitter);
    });
    return emitter;
  }

  juiceSplash(x, y, tintColor = 0xffffff) {
    return this._burst('particle_dot', x, y, {
      tint: tintColor,
      speed: { min: 120, max: 380 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.1, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 550,
      gravityY: 900,
      quantity: 16,
      blendMode: 'ADD',
    });
  }

  sparkles(x, y, tintColor = 0xffc93c) {
    return this._burst('particle_spark', x, y, {
      tint: tintColor,
      speed: { min: 60, max: 220 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 700,
      rotate: { start: 0, end: 180 },
      quantity: 14,
      blendMode: 'ADD',
    });
  }
  goldBurst(x, y) {
    // Main gold explosion
    this._burst('particle_star', x, y, {
      tint: [0xffd700, 0xfff27a, 0xffffff],
      speed: { min: 180, max: 450 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.4, end: 0 },
      alpha: { start: 1, end: 0 },
      rotate: { start: 0, end: 360 },
      lifespan: 700,
      quantity: 24,
      blendMode: 'ADD',
    });
  
    // Extra sparkles
    this.sparkles(x, y, 0xffd700);
  
    // Camera flash
    this.scene.cameras.main.flash(120, 255, 220, 80);
  }

  smoke(x, y) {
    return this._burst('particle_smoke', x, y, {
      tint: 0x666666,
      speed: { min: 20, max: 80 },
      angle: { min: 250, max: 290 },
      scale: { start: 0.6, end: 1.6 },
      alpha: { start: 0.5, end: 0 },
      lifespan: 900,
      quantity: 8,
    });
  }

  stars(x, y, tintColor = 0xffffff) {
    return this._burst('particle_star', x, y, {
      tint: tintColor,
      speed: { min: 80, max: 260 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      rotate: { start: 0, end: 90 },
      lifespan: 650,
      quantity: 10,
      blendMode: 'ADD',
    });
  }

  fire(x, y) {
    return this._burst('particle_dot', x, y, {
      tint: [0xff6a2b, 0xffc93c, 0xe8412c],
      speed: { min: 100, max: 300 },
      angle: { min: 250, max: 290 },
      scale: { start: 1.2, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 500,
      quantity: 14,
      blendMode: 'ADD',
    });
  }

  explosion(x, y) {
    this._burst('particle_dot', x, y, {
      tint: [0xff6a2b, 0xffc93c, 0xffffff],
      speed: { min: 200, max: 560 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.6, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 650,
      quantity: 28,
      blendMode: 'ADD',
    });
    this.smoke(x, y);
    this.scene.cameras.main.shake(220, 0.012);
    this.scene.cameras.main.flash(120, 255, 106, 43);
  }

  destroy() {
    this.activeEmitters.forEach((emitter) => {
      if (emitter && emitter.active) emitter.destroy();
    });
    this.activeEmitters.clear();
  }
}
