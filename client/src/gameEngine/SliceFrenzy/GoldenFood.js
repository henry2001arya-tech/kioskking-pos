import { GOLDEN_FOOD_TYPES } from './Config.js';
import { createFlyingSprite } from './Food.js';

/**
 * GoldenFood.js
 * Rare, high-value flying items. Visually distinguished by a golden tint,
 * a soft pulsing glow, and a continuous sparkle trail while airborne.
 */

export function spawnGoldenFood(scene, { typeKey, x, y, velocityX, velocityY, particleManager }) {
  const type = GOLDEN_FOOD_TYPES[typeKey];
  const sprite = createFlyingSprite(scene, {
    textureKey: type.texture,
    x,
    y,
    velocityX,
    velocityY,
    radius: type.radius,
    data: { kind: 'golden', typeKey, score: type.score },
  });

  scene.tweens.add({
    targets: sprite,
    alpha: { from: 1, to: 0.75 },
    duration: 260,
    yoyo: true,
    repeat: -1,
  });
  scene.tweens.add({
    targets: sprite,
    scale: { from: 1, to: 1.08 },
    duration: 260,
    yoyo: true,
    repeat: -1,
  });

  sprite.setData('sparkleEvent', scene.time.addEvent({
    delay: 90,
    loop: true,
    callback: () => {
      if (sprite.active) particleManager.sparkles(sprite.x, sprite.y, 0xffe89a);
    },
  }));

  sprite.on('destroy', () => {
    const ev = sprite.getData('sparkleEvent');
    if (ev) ev.remove(false);
  });

  return sprite;
}

export function sliceGoldenFood(scene, sprite, particleManager, soundManager) {
  if (!sprite.active || sprite.getData('sliced')) return;
  sprite.setData('sliced', true);
  particleManager.stars(sprite.x, sprite.y, 0xffd76a);
  particleManager.sparkles(sprite.x, sprite.y, 0xffffff);
  soundManager.playGoldenSparkle();
  sprite.destroy();
}
