import { BOMB_CONFIG } from './Config.js';
import { createFlyingSprite } from './Food.js';

/**
 * Bomb.js
 * Bombs cost a life instead of scoring points.
 */

export function spawnBomb(scene, { x, y, velocityX, velocityY }) {
  const sprite = createFlyingSprite(scene, {
    textureKey: 'bomb',
    x,
    y,
    velocityX,
    velocityY,
    radius: BOMB_CONFIG.radius,
    data: { kind: 'bomb' },
  });

  // Adjust this value until the bomb looks the same size as the food
  sprite.setDisplaySize(120, 120);

  return sprite;
}

export function explodeBomb(scene, sprite, particleManager, soundManager) {
  if (!sprite.active || sprite.getData('sliced')) return;

  sprite.setData('sliced', true);

  const { x, y } = sprite;

  particleManager.explosion(x, y);
  soundManager.playExplosion();

  sprite.destroy();
}
export function syncBombFuse(sprite) {
  // No-op because the bomb PNG already includes the fuse.
}