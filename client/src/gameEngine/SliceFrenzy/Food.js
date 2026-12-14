import { FOOD_TYPES } from './Config.js';
import { randomRange } from './Utils.js';

/**
 * Food.js
 * Creates flying food objects and handles slicing.
 */

export function createFlyingSprite(
  scene,
  { textureKey, x, y, velocityX, velocityY, radius, data = {} }
) {
  const sprite = scene.physics.add.sprite(x, y, textureKey);

  sprite.setCircle(
    radius,
    sprite.width / 2 - radius,
    sprite.height / 2 - radius
  );

  sprite.body.setAllowGravity(true);
  sprite.setVelocity(velocityX, velocityY);
  sprite.setAngularVelocity(randomRange(-140, 140));
  sprite.setDepth(30);
  sprite.setData('sliced', false);

  Object.entries(data).forEach(([k, v]) => sprite.setData(k, v));

  return sprite;
}

export function spawnFood(
  scene,
  { typeKey, x, y, velocityX, velocityY }
) {
  const type = FOOD_TYPES[typeKey];

  return createFlyingSprite(scene, {
    textureKey: type.texture,
    x,
    y,
    velocityX,
    velocityY,
    radius: type.radius,
    data: {
      kind: 'food',
      typeKey,
      score: type.score,
    },
  });
}

export function sliceFood(
  scene,
  sprite,
  particleManager,
  soundManager
) {
  if (!sprite.active || sprite.getData('sliced')) return;

  sprite.setData('sliced', true);

  const { x, y } = sprite;
  const typeKey = sprite.getData('typeKey');
  const type = FOOD_TYPES[typeKey];

  particleManager.juiceSplash(
    x,
    y,
    type?.accentColor || 0xffffff
  );

  soundManager.playSlice();

  // Left slice
  const leftHalf = scene.physics.add.image(
    x,
    y,
    type.cutLeft
  );

  leftHalf.setDepth(35);
  leftHalf.setScale(sprite.scaleX, sprite.scaleY);
  leftHalf.setVelocity(
    randomRange(-350, -220),
    randomRange(-550, -350)
  );
  leftHalf.setAngularVelocity(randomRange(-450, -250));
  leftHalf.setGravityY(1500);

  // Right slice
  const rightHalf = scene.physics.add.image(
    x,
    y,
    type.cutRight
  );

  rightHalf.setDepth(35);
  rightHalf.setScale(sprite.scaleX, sprite.scaleY);
  rightHalf.setVelocity(
    randomRange(220, 350),
    randomRange(-550, -350)
  );
  rightHalf.setAngularVelocity(randomRange(250, 450));
  rightHalf.setGravityY(1500);

  scene.time.delayedCall(1500, () => {
    leftHalf.destroy();
    rightHalf.destroy();
  });

  sprite.destroy();
}