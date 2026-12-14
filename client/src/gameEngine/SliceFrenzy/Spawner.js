import {
  FOOD_TYPES,
  GOLDEN_FOOD_TYPES,
  DIFFICULTY_STEP_SECONDS,
  DIFFICULTY_CURVE,
  PHYSICS_GRAVITY_Y,
} from './Config.js';
import { randomRange, randomInt, pickWeighted, difficultyIndex, clamp } from './Utils.js';

const FOOD_KEYS = Object.keys(FOOD_TYPES);
const GOLDEN_KEYS = Object.keys(GOLDEN_FOOD_TYPES);

/**
 * Spawner.js
 * Owns the spawn-timing loop and decides *what* to launch and *how*,
 * scaling spawn rate, launch speed, bomb chance and golden chance every
 * DIFFICULTY_STEP_SECONDS. GameScene supplies the actual creation callbacks
 * so this module stays free of any Phaser GameObject knowledge beyond timing.
 */
export default class Spawner {
  constructor(scene, { onSpawnFood, onSpawnGolden, onSpawnBomb, onSpawnIce, getElapsedSeconds, getActiveCount }) {
    this.scene = scene;
    this.onSpawnFood = onSpawnFood;
    this.onSpawnGolden = onSpawnGolden;
    this.onSpawnBomb = onSpawnBomb;
    this.onSpawnIce = onSpawnIce;
    this.getElapsedSeconds = getElapsedSeconds;
    this.getActiveCount = getActiveCount;
    this.timer = null;
    this.paused = false;
    this.iceCubeCooldownUntil = 0;
    this.forcedGoldenChance = null;
    this._scheduleNext();
  }

  _currentDifficulty() {
    const idx = difficultyIndex(this.getElapsedSeconds(), DIFFICULTY_STEP_SECONDS, DIFFICULTY_CURVE.spawnIntervalMs.length);
    return {
      idx,
      spawnIntervalMs: DIFFICULTY_CURVE.spawnIntervalMs[idx],
      minLaunchSpeed: DIFFICULTY_CURVE.minLaunchSpeed[idx],
      maxLaunchSpeed: DIFFICULTY_CURVE.maxLaunchSpeed[idx],
      bombChance: DIFFICULTY_CURVE.bombChance[idx],
      goldenChance: DIFFICULTY_CURVE.goldenChance[idx],
      maxSimultaneous: DIFFICULTY_CURVE.maxSimultaneous[idx],
    };
  }

  _scheduleNext() {
    const diff = this._currentDifficulty();
    this.timer = this.scene.time.delayedCall(diff.spawnIntervalMs, () => this._spawnWave());
  }

  _spawnWave() {
    if (!this.paused) {
      const diff = this._currentDifficulty();
      if (this.getActiveCount() < diff.maxSimultaneous) {
        const burst = randomInt(1, Math.min(2, diff.maxSimultaneous));
        for (let i = 0; i < burst; i++) {
          this.scene.time.delayedCall(i * 90, () => this._launchOne(diff));
        }
      }
    }
    this._scheduleNext();
  }

  _launchOne(diff) {
    const width = this.scene.scale.width;
    const roll = Math.random();
    const goldenChance = this.forcedGoldenChance != null ? this.forcedGoldenChance : diff.goldenChance;

    const canSpawnIce = this.scene.time.now > this.iceCubeCooldownUntil;

    if (roll < diff.bombChance) {
      this._launch(this.onSpawnBomb, diff, width);
      return;
    }
    if (roll < diff.bombChance + goldenChance) {
      const typeKey = GOLDEN_KEYS[randomInt(0, GOLDEN_KEYS.length - 1)];
      this._launch((args) => this.onSpawnGolden({ ...args, typeKey }), diff, width);
      return;
    }
    if (canSpawnIce && roll < diff.bombChance + goldenChance + 0.04) {
      this.iceCubeCooldownUntil = this.scene.time.now + 15000;
      this._launch(this.onSpawnIce, diff, width);
      return;
    }

    const typeKey = pickWeighted([
      { value: "burger", weight: 14 },
      { value: "veg_momo", weight: 16 },
      { value: "chicken_momo", weight: 16 },
      { value: "pizza", weight: 12 },
      { value: "fries", weight: 18 },
      { value: "coffee", weight: 8 },
      { value: "shake", weight: 8 },
      { value: "mocktail", weight: 8 }
  ]);
  this._launch((args) => this.onSpawnFood({ ...args, typeKey }), diff, width);
  }

  _launch(callback, diff, width) {
    const margin = width * 0.14;
    const x = randomRange(margin, width - margin);
    const y = this.scene.scale.height + 80;
  
    const speed = randomRange(diff.minLaunchSpeed, diff.maxLaunchSpeed);
    const targetX = randomRange(width * 0.3, width * 0.7);
    const horizontalBias = (targetX - x) * 0.55;
  
    const apexHeight = randomRange(0.35, 0.62) * this.scene.scale.height;
  
    const velocityY = -Math.sqrt(2 * PHYSICS_GRAVITY_Y * apexHeight);
    const velocityX = clamp(horizontalBias, -speed * 0.5, speed * 0.5);
  
    callback({ x, y, velocityX, velocityY });
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
  }

  destroy() {
    if (this.timer) this.timer.remove(false);
  }
}
