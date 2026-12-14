import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, STARTING_LIVES } from '../Config.js';
import { formatTime } from '../Utils.js';
import { popIn, pressFeedback } from '../Animations.js';

/**
 * UIScene.js
 * A parallel overlay scene. It never mutates gameplay state directly -
 * it only listens to events emitted by GameScene and renders HUD widgets,
 * and emits control intents (pause/resume/quit) back to GameScene.
 */
export default class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
  }

  create() {
    this.gameScene = this.scene.get('GameScene');
    this.soundManager = this.game.registry.get('soundManager');

    this._buildScoreAndTimer();
    this._buildLives();
    this._buildPauseButton();
    this._buildComboLabel();
    this._buildMissionLabel();
    this._buildSpecialBanner();
    this._buildPauseMenu();

    this.gameScene.events.on('score-update', this._onScore, this);
    this.gameScene.events.on('timer-update', this._onTimer, this);
    this.gameScene.events.on('lives-update', this._onLives, this);
    this.gameScene.events.on('combo-update', this._onCombo, this);
    this.gameScene.events.on('mission-update', this._onMission, this);
    this.gameScene.events.on('special-mode-start', this._onSpecialStart, this);
    this.gameScene.events.on('special-mode-end', this._onSpecialEnd, this);
    this.gameScene.events.on('pause-update', this._onPauseUpdate, this);

    this.events.once('shutdown', () => this._cleanup());
  }

  _buildScoreAndTimer() {
    this.scoreText = this.add.text(28, 24, 'SCORE  0', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#ffc93c',
      stroke: '#160f0b',
      strokeThickness: 5,
    }).setDepth(90);

    this.timerText = this.add.text(GAME_WIDTH - 28, 24, '1:00', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#fbefdd',
      stroke: '#160f0b',
      strokeThickness: 5,
    }).setOrigin(1, 0).setDepth(90);
  }

  _buildLives() {
    this.heartIcons = [];
    for (let i = 0; i < STARTING_LIVES; i++) {
      const heart = this.add.image(GAME_WIDTH - 40 - i * 38, 70, 'ui_heart').setDepth(90).setScale(1.1);
      this.heartIcons.push(heart);
    }
  }

  _buildPauseButton() {
    const btn = this.add.container(GAME_WIDTH - 34, 118).setDepth(90);
    const bg = this.add.circle(0, 0, 26, 0x2e3238, 0.9).setStrokeStyle(2, 0xff6a2b, 0.8);
    const bar1 = this.add.rectangle(-6, 0, 6, 20, 0xfbefdd);
    const bar2 = this.add.rectangle(6, 0, 6, 20, 0xfbefdd);
    btn.add([bg, bar1, bar2]);
    btn.setSize(52, 52);
    btn.setInteractive({ useHandCursor: true });
    pressFeedback(this, btn);
    btn.on('pointerup', () => {
      this.soundManager?.playUiTap();
      this._togglePause();
    });
  }

  _buildComboLabel() {
    this.comboText = this.add.text(GAME_WIDTH / 2, 150, '', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '30px',
      fontStyle: '600',
      color: '#ff6a2b',
      stroke: '#160f0b',
      strokeThickness: 5,
    }).setOrigin(0.5).setDepth(90);
  }

  _buildMissionLabel() {
    this.missionText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 36, '', {
      fontFamily: 'Rubik, sans-serif',
      fontSize: '20px',
      color: '#d8c9ab',
    }).setOrigin(0.5).setDepth(90);
  }

  _buildSpecialBanner() {
    this.specialBanner = this.add.text(GAME_WIDTH / 2, 210, '', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '26px',
      fontStyle: '700',
      color: '#ffffff',
      backgroundColor: '#cc4b16',
      padding: { left: 16, right: 16, top: 6, bottom: 6 },
    }).setOrigin(0.5).setDepth(90).setAlpha(0);
  }

  _buildPauseMenu() {
    this.pauseRoot = this.add.container(0, 0).setDepth(150).setVisible(false);
  
    const overlay = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x000000,
      0.72
    );
  
    const title = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT * 0.40,
      'PAUSED',
      {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '48px',
        fontStyle: '700',
        color: '#ffc93c',
      }
    ).setOrigin(0.5);
  
    const resumeBtn = this._pauseMenuButton(
      GAME_HEIGHT * 0.55,
      'RESUME',
      () => this._togglePause()
    );
  
    this.pauseRoot.add([overlay, title, resumeBtn]);
  }
  _pauseMenuButton(y, label, onTap) {
    const container = this.add.container(GAME_WIDTH / 2, y);
    const bg = this.add.image(0, 0, 'ui_button').setDisplaySize(300, 84);
    const text = this.add.text(0, 0, label, {
      fontFamily: 'Fredoka, sans-serif', fontSize: '26px', fontStyle: '600', color: '#fbefdd',
    }).setOrigin(0.5);
    container.add([bg, text]);
    container.setSize(300, 84);
    container.setInteractive({ useHandCursor: true });
    pressFeedback(this, container);
    container.on('pointerup', () => {
      this.soundManager?.playUiTap();
      onTap();
    });
    return container;
  }

  _togglePause() {
    const next = !this.pauseRoot.visible;
    this.pauseRoot.setVisible(next);
    this.gameScene.setPaused(next);
  }

  
  _onPauseUpdate(paused) {
    this.pauseRoot.setVisible(paused);
  }

  _onScore(value) {
    this.scoreText.setText(`SCORE  ${value}`);
    this.tweens.add({ targets: this.scoreText, scale: 1.15, duration: 90, yoyo: true });
  }

  _onTimer(seconds) {
    this.timerText.setText(formatTime(seconds));
    if (seconds <= 5) this.timerText.setColor('#e8412c');
  }

  _onLives(lives) {
    this.heartIcons.forEach((heart, i) => {
      heart.setTexture(i < lives ? 'ui_heart' : 'ui_heart_empty');
      if (i === lives) {
        this.tweens.add({ targets: heart, scale: 1.4, duration: 140, yoyo: true });
      }
    });
  }

  _onCombo(count) {
    if (count >= 2) {
      this.comboText.setText(`${count}x COMBO`);
      this.comboText.setAlpha(1);
      popIn(this, this.comboText, { duration: 160 });
    } else {
      this.comboText.setText('');
    }
  }

  _onMission(text) {
    this.missionText.setText(text);
  }

  _onSpecialStart(key) {
    const labels = {
      fever: 'FEVER MODE!',
      goldenRain: 'GOLDEN RAIN!',
      slowMotion: 'FAST MOTION!',
      doubleScore: 'DOUBLE SCORE!',
    };
    this.specialBanner.setText(labels[key] || key.toUpperCase());
    this.specialBanner.setAlpha(1);
    this.tweens.add({
      targets: this.specialBanner,
      scale: { from: 0.7, to: 1 },
      duration: 220,
      ease: 'Back.Out',
    });
  }

  _onSpecialEnd() {
    this.tweens.add({
      targets: this.specialBanner,
      alpha: 0,
      duration: 250,
    });
  }

  _cleanup() {
    if (!this.gameScene || !this.gameScene.events) return;
    this.gameScene.events.off('score-update', this._onScore, this);
    this.gameScene.events.off('timer-update', this._onTimer, this);
    this.gameScene.events.off('lives-update', this._onLives, this);
    this.gameScene.events.off('combo-update', this._onCombo, this);
    this.gameScene.events.off('mission-update', this._onMission, this);
    this.gameScene.events.off('special-mode-start', this._onSpecialStart, this);
    this.gameScene.events.off('special-mode-end', this._onSpecialEnd, this);
    this.gameScene.events.off('pause-update', this._onPauseUpdate, this);
  }
}
