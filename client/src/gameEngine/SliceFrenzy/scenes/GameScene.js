import Phaser from 'phaser';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  ROUND_DURATION_SECONDS,
  STARTING_LIVES,
  SPECIAL_MODES,
  ICE_CUBE,
} from '../Config.js';
import { spawnFood, sliceFood, createFlyingSprite } from '../Food.js';
import { spawnBomb, explodeBomb, syncBombFuse } from '../Bomb.js';
import { spawnGoldenFood, sliceGoldenFood } from '../GoldenFood.js';
import Spawner from '../Spawner.js';
import ComboManager from '../ComboManager.js';
import ParticleManager from '../ParticleManager.js';
import KnifeTrail from '../KnifeTrail.js';
import { floatingScore, comboPopup } from '../Animations.js';
import { distance } from '../Utils.js';
import Storage from '../Storage.js';
import CameraEffects from '../CameraEffects';

const ICE_CUBE_RADIUS = ICE_CUBE.radius;

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init() {
    this.score = 0;
    this.lives = STARTING_LIVES;
    this.timeRemaining = ROUND_DURATION_SECONDS;
    this.foodsSliced = 0;
    this.foodsMissed = 0;
    this.highestCombo = 0;
    this.scoreMultiplier = 1;
    this.isPaused = false;
    this.isGameOver = false;
    this.activeSpecialModes = new Set();
  }

  create() {
    window.__kk_gameInProgress = true;
    this.soundManager = this.game.registry.get('soundManager');
    this.settings = Storage.getSettings();

    this.add.image(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      'bg_kioskking_menu'
    ).setDisplaySize(GAME_WIDTH, GAME_HEIGHT);
    this.physics.world.setBounds(-100, -200, GAME_WIDTH + 200, GAME_HEIGHT + 400);

    this.particleManager = new ParticleManager(this);
    this.knifeTrail = new KnifeTrail(this);
    this.cameraEffects = new CameraEffects(this);
    this.activeItems = new Set();

    this.combo = new ComboManager({
      windowMs: 900,
      onComboStep: (count, tier) => this._onComboStep(count, tier),
      onComboBreak: () => this.events.emit('combo-update', 0),
    });

    this.spawner = new Spawner(this, {
      onSpawnFood: (args) => this._handleSpawnFood(args),
      onSpawnGolden: (args) => this._handleSpawnGolden(args),
      onSpawnBomb: (args) => this._handleSpawnBomb(args),
      onSpawnIce: (args) => this._handleSpawnIce(args),
      getElapsedSeconds: () => ROUND_DURATION_SECONDS - this.timeRemaining,
      getActiveCount: () => this.activeItems.size,
    });

    this._setupInput();
    this._setupTimer();
    this._setupSpecialModeLoop();

    this.scene.launch('UIScene');
    this.uiScene = this.scene.get('UIScene');

    this.events.emit('score-update', this.score);
    this.events.emit('lives-update', this.lives);
    this.events.emit('timer-update', this.timeRemaining);
    this.events.emit('mission-update', 'Slice 20 items to impress the chef!');

    this.events.once('shutdown', () => this._cleanup());
  }

  // ---------------------------------------------------------------- input

  _setupInput() {
    this.input.addPointer(3); // support up to 4 simultaneous touches

    this.input.on('pointermove', (pointer) => {
      if (this.isPaused || this.isGameOver || !pointer.isDown) return;
      const segment = this.knifeTrail.addPoint(pointer.id, pointer.x, pointer.y);
      if (segment) this._checkSliceAlongSegment(segment);
    });

    this.input.on('pointerdown', (pointer) => {
      if (this.isPaused || this.isGameOver) return;
      this.knifeTrail.addPoint(pointer.id, pointer.x, pointer.y);
      this.soundManager?.resumeIfSuspended();
    });

    this.input.on('pointerup', (pointer) => this.knifeTrail.clearPointer(pointer.id));
    this.input.on('pointerupoutside', (pointer) => this.knifeTrail.clearPointer(pointer.id));
  }

  _checkSliceAlongSegment(segment) {
    const { x1, y1, x2, y2 } = segment;
    this.activeItems.forEach((sprite) => {
      if (!sprite.active || sprite.getData('sliced')) return;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy || 1;
      let t = ((sprite.x - x1) * dx + (sprite.y - y1) * dy) / lenSq;
      t = Phaser.Math.Clamp(t, 0, 1);
      const closestX = x1 + t * dx;
      const closestY = y1 + t * dy;
      let radius;

      switch (sprite.getData('kind')) {
        case 'bomb':
          radius = 56;
          break;

          case 'ice':
            radius = ICE_CUBE.radius;
            break;

        default:
          radius = sprite.body ? sprite.body.radius : 50;
      }
if (distance(closestX, closestY, sprite.x, sprite.y) <= radius + 18) {
        this._onSliceHit(sprite);
      }
    });
  }

  // ------------------------------------------------------------- spawning

  _registerItem(sprite) {
    this.activeItems.add(sprite);
    sprite.on('destroy', () => this.activeItems.delete(sprite));
  }

  _handleSpawnFood(args) {
    const sprite = spawnFood(this, args);
    this._registerItem(sprite);
  }

  _handleSpawnGolden(args) {
    const sprite = spawnGoldenFood(this, { ...args, particleManager: this.particleManager });
    this._registerItem(sprite);
  }

  _handleSpawnBomb(args) {
    const sprite = spawnBomb(this, args);
    this._registerItem(sprite);
  }

_handleSpawnIce(args) {
  const sprite = createFlyingSprite(this, {
    textureKey: ICE_CUBE.texture,
    x: args.x,
    y: args.y,
    velocityX: args.velocityX,
    velocityY: args.velocityY,
    radius: ICE_CUBE.radius,
    data: {
      kind: 'ice',
      score: 0,
    },
  });

  sprite.setAngularVelocity(Phaser.Math.Between(-100, 100));

  this._registerItem(sprite);
}
  // ------------------------------------------------------------ slicing

  _onSliceHit(sprite) {
    const kind = sprite.getData('kind');
  
    if (kind === 'bomb') {
      explodeBomb(this, sprite, this.particleManager, this.soundManager);
      this.cameraEffects.bomb();
      this._loseLife();
      this.combo.reset();
      this.events.emit('combo-update', 0);
      return;
    }

    if (kind === 'ice') {
      sprite.setData('sliced', true);
      this.particleManager.sparkles(sprite.x, sprite.y, 0xbfeeff);
      this.cameraEffects.freeze();
      this._activateSpecialMode('slowMotion');
      sprite.destroy();
      return;
    }

    const baseScore = sprite.getData('score') || 0;
    const awarded = Math.round(baseScore * this.scoreMultiplier);
    this.score += awarded;
    this.foodsSliced += 1;
    this.events.emit('score-update', this.score);
    floatingScore(this, sprite.x, sprite.y, awarded);

    if (kind === 'golden') {
      sliceGoldenFood(this, sprite, this.particleManager, this.soundManager);
  
      this.cameraEffects.slice(1.4);
      this.soundManager.playGoldenSparkle();
      this.particleManager.goldBurst(sprite.x, sprite.y);
  
  } else {
      sliceFood(this, sprite, this.particleManager, this.soundManager);
      this.cameraEffects.slice();
  }

    const result = this.combo.registerSlice(this);
    this.events.emit('combo-update', result.count);
    this.soundManager?.playCombo(Math.min(result.count, 8));
    if (result.tier) {
      comboPopup(this, result.tier.label, result.tier.color);
      this.cameraEffects.combo(result.count);
      this.events.emit('combo-tier', result.tier.label);
      if (result.tier.count === SPECIAL_MODES.fever.triggerCombo) {
        this._activateSpecialMode('fever');
      }
    }
    this.highestCombo = Math.max(this.highestCombo, result.count);
  }

  _onComboStep() {
    // Hook reserved for future combo-linked visual/audio escalation.
  }

  _loseLife() {
    this.lives = Math.max(0, this.lives - 1);
    this.events.emit('lives-update', this.lives);
    this.cameras.main.shake(200, 0.015);
    if (this.lives <= 0) {
      this._endGame();
    }
  }

  // --------------------------------------------------------- special modes

  _setupSpecialModeLoop() {
    this.specialModeTimer = this.time.addEvent({
      delay: 9000,
      loop: true,
      callback: () => {
        if (this.isPaused || this.isGameOver) return;
        if (Math.random() < 0.35 && this.activeSpecialModes.size === 0) {
          const pool = ['goldenRain', 'doubleScore'];
          const pick = pool[Phaser.Math.Between(0, pool.length - 1)];
          this._activateSpecialMode(pick);
        }
      },
    });
  }

  _activateSpecialMode(key) {
    if (this.activeSpecialModes.has(key)) return;
    const cfg = SPECIAL_MODES[key];
    this.activeSpecialModes.add(key);
    this.events.emit('special-mode-start', key);

    if (key === 'fever' || key === 'doubleScore') {
      this.scoreMultiplier = Math.max(this.scoreMultiplier, cfg.scoreMultiplier);
    }
    if (key === 'goldenRain') {
      this.spawner.forcedGoldenChance = cfg.goldenChanceOverride;
    }
    if (key === 'slowMotion') {
      this.physics.world.timeScale = cfg.timeScale;
    }
    this.time.delayedCall(cfg.durationMs, () => {
      this.activeSpecialModes.delete(key);
      this.events.emit('special-mode-end', key);
      if (key === 'fever' || key === 'doubleScore') {
        const stillActive = [...this.activeSpecialModes].some((k) => k === 'fever' || k === 'doubleScore');
        if (!stillActive) this.scoreMultiplier = 1;
      }
      if (key === 'goldenRain') {
        this.spawner.forcedGoldenChance = null;
      }
      if (key === 'slowMotion') {
        this.physics.world.timeScale = 1;
      }
    });
  }

  // -------------------------------------------------------------- timer

  _setupTimer() {
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        if (this.isPaused || this.isGameOver) return;
        this.timeRemaining -= 1;
        this.events.emit('timer-update', this.timeRemaining);
        if (this.timeRemaining <= 5 && this.timeRemaining > 0) {
          this.soundManager?.playCountdownTick();
        }
        if (this.timeRemaining <= 0) {
          this._endGame();
        }
      },
    });
  }

  // ------------------------------------------------------------ lifecycle

  update() {
    if (this.isPaused || this.isGameOver) return;
    this.activeItems.forEach((sprite) => {
      if (!sprite.active) return;
      if (sprite.getData('kind') === 'bomb') syncBombFuse(sprite);

      const offScreen = sprite.y > GAME_HEIGHT + 160
        || sprite.x < -220
        || sprite.x > GAME_WIDTH + 220;

      if (offScreen) {
        const kind = sprite.getData('kind');
        const fellPastBottom = sprite.y > GAME_HEIGHT + 100;
        if (fellPastBottom && (kind === 'food' || kind === 'golden') && !sprite.getData('sliced')) {
          this.foodsMissed += 1;
        }
        sprite.destroy();
      }
    });
  }

  setPaused(paused) {
    this.isPaused = paused;
    if (paused) {
      this.physics.world.pause();
      this.spawner.pause();
    } else {
      this.physics.world.resume();
      this.spawner.resume();
      this.soundManager?.resumeIfSuspended();
    }
    this.events.emit('pause-update', paused);
  }

  onAppHidden() {
    if (!this.isGameOver) this.setPaused(true);
  }

  onAppVisible() {
    // Stay paused; player must explicitly resume via the pause menu.
  }

  onBrowserBack() {
    if (!this.isGameOver) this.setPaused(true);
  }

  _endGame() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    this.cameraEffects.gameOver();
    window.__kk_gameInProgress = false;
    this.physics.world.pause();
    this.spawner.pause();
    if (this.timerEvent) this.timerEvent.remove(false);
    if (this.specialModeTimer) this.specialModeTimer.remove(false);

    const isHighScore = Storage.setHighScore(this.score);
    const accuracyBase = this.foodsSliced + this.foodsMissed;
    const accuracy = accuracyBase > 0 ? Math.round((this.foodsSliced / accuracyBase) * 100) : 100;

    if (this.lives <= 0) {
      this.soundManager?.playGameOver();
    } else {
      this.soundManager?.playVictory();
    }

    this.time.delayedCall(600, () => {
      this.scene.stop('UIScene');
      this.scene.start('GameOverScene', {
        score: this.score,
        highestCombo: this.highestCombo,
        foodsSliced: this.foodsSliced,
        accuracy,
        isHighScore,
      });
    });
  }

  _cleanup() {
    window.__kk_gameInProgress = false;
    if (this.spawner) this.spawner.destroy();
    if (this.combo) this.combo.destroy();
    if (this.knifeTrail) this.knifeTrail.destroy();
    if (this.particleManager) this.particleManager.destroy();
    if (this.timerEvent) this.timerEvent.remove(false);
    if (this.specialModeTimer) this.specialModeTimer.remove(false);
    this.activeItems.forEach((sprite) => sprite.active && sprite.destroy());
    this.activeItems.clear();
    this.input.off('pointermove');
    this.input.off('pointerdown');
    this.input.off('pointerup');
    this.input.off('pointerupoutside');
  }
}
