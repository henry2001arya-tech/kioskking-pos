/**
 * KnifeTrail.js
 * Renders a glowing, fading blade trail behind every active pointer and
 * exposes the most recent movement segment so GameScene can perform
 * segment-vs-circle slice detection against food sprites.
 * Supports multiple simultaneous pointers (multi-touch slicing).
 */
export default class KnifeTrail {
  constructor(scene, { maxPoints = 14, color = 0xfff3d6, glowColor = 0xff6a2b } = {}) {
    this.scene = scene;
    this.maxPoints = maxPoints;
    this.color = color;
    this.glowColor = glowColor;
    this.pointerTrails = new Map(); // pointerId -> [{x,y,t}]
    this.graphics = scene.add.graphics().setDepth(70);
    this._updateEvent = scene.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => this._redraw(),
    });
  }

  addPoint(pointerId, x, y) {
    if (!this.pointerTrails.has(pointerId)) {
      this.pointerTrails.set(pointerId, []);
    }
    const trail = this.pointerTrails.get(pointerId);
    const prev = trail[trail.length - 1];
    trail.push({ x, y, t: this.scene.time.now });
    if (trail.length > this.maxPoints) trail.shift();
    return prev ? { x1: prev.x, y1: prev.y, x2: x, y2: y } : null;
  }

  clearPointer(pointerId) {
    this.pointerTrails.delete(pointerId);
  }

  _redraw() {
    const g = this.graphics;
    g.clear();
    const now = this.scene.time.now;

    this.pointerTrails.forEach((trail) => {
      // Drop stale points so the trail fades out even mid-swipe pause.
      while (trail.length && now - trail[0].t > 280) trail.shift();
      if (trail.length < 2) return;

      for (let i = 1; i < trail.length; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];
        const age = (now - p1.t) / 280;
        const alpha = Math.max(0, 1 - age);
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const speed = Math.sqrt(dx * dx + dy * dy);

        const width = Phaser.Math.Clamp(speed * 0.08, 4, 18);

        // Outer glow
        g.lineStyle(width + 8, this.glowColor, alpha * 0.22);
        g.beginPath();
        g.moveTo(p0.x, p0.y);
        g.lineTo(p1.x, p1.y);
        g.strokePath();

        // Bright blade core
        g.lineStyle(width * 0.45, this.color, alpha);
        g.beginPath();
        g.moveTo(p0.x, p0.y);
        g.lineTo(p1.x, p1.y);
        g.strokePath();

        // Razor edge highlight
        g.lineStyle(1.5, 0xfffdf5, alpha);
        g.beginPath();
        g.moveTo(p0.x, p0.y);
        g.lineTo(p1.x, p1.y);
        g.strokePath();
      }
    });
  }

  destroy() {
    if (this._updateEvent) this._updateEvent.remove(false);
    this.pointerTrails.clear();
    if (this.graphics) this.graphics.destroy();
  }
}
