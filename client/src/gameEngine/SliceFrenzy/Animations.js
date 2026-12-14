/**
 * Animations.js
 * Shared tween recipes used across scenes. Every helper returns the
 * created game object so callers can attach further logic if needed,
 * and every tween destroys its target on completion to avoid leaks.
 */

export function floatingScore(scene, x, y, value, color = '#ffc93c') {
  const text = scene.add.text(x, y, `+${value}`, {
    fontFamily: 'Rubik, sans-serif',
    fontSize: '40px',
    fontStyle: 'bold',
    color,
    stroke: '#160f0b',
    strokeThickness: 6,
  }).setOrigin(0.5).setDepth(60);

  scene.tweens.add({
    targets: text,
    y: y - 90,
    alpha: 0,
    scale: { from: 0.6, to: 1.15 },
    duration: 700,
    ease: 'Cubic.Out',
    onComplete: () => text.destroy(),
  });
  return text;
}

export function comboPopup(scene, label, color = '#ffc93c') {
  const centerX = scene.scale.width / 2;
  const centerY = scene.scale.height * 0.32;

  const text = scene.add.text(centerX, centerY, label, {
    fontFamily: 'Fredoka, sans-serif',
    fontSize: '64px',
    fontStyle: 'bold',
    color,
    stroke: '#160f0b',
    strokeThickness: 8,
  }).setOrigin(0.5).setDepth(80).setScale(0.3).setAngle(-6);

  scene.tweens.add({
    targets: text,
    scale: { from: 0.3, to: 1 },
    angle: { from: -6, to: 0 },
    duration: 220,
    ease: 'Back.Out',
    onComplete: () => {
      scene.tweens.add({
        targets: text,
        delay: 380,
        alpha: 0,
        y: centerY - 40,
        duration: 300,
        ease: 'Cubic.In',
        onComplete: () => text.destroy(),
      });
    },
  });
  return text;
}

export function popIn(scene, target, { delay = 0, duration = 260 } = {}) {
  target.setScale(0);
  scene.tweens.add({
    targets: target,
    scale: 1,
    duration,
    delay,
    ease: 'Back.Out',
  });
  return target;
}

export function pressFeedback(scene, target) {
  target.on('pointerdown', () => {
    scene.tweens.add({ targets: target, scale: 0.92, duration: 90, ease: 'Cubic.Out' });
  });
  target.on('pointerup', () => {
    scene.tweens.add({ targets: target, scale: 1, duration: 120, ease: 'Back.Out' });
  });
  target.on('pointerout', () => {
    scene.tweens.add({ targets: target, scale: 1, duration: 120, ease: 'Back.Out' });
  });
  return target;
}

export function shakeCamera(scene, duration = 200, intensity = 0.01) {
  scene.cameras.main.shake(duration, intensity);
}

export function flashText(scene, target, color = '#ff6a2b') {
  const original = target.style.color;
  target.setColor(color);
  scene.time.delayedCall(150, () => {
    if (target.active) target.setColor(original);
  });
}
