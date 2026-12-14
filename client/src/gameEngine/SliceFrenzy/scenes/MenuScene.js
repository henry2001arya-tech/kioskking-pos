import Phaser from 'phaser';
import { COLORS, GAME_WIDTH, GAME_HEIGHT } from '../Config.js';
import Storage from '../Storage.js';

import { popIn, pressFeedback } from '../Animations.js';

/**
 * MenuScene.js
 * The front door of the game: logo, primary navigation, and four
 * lightweight modal panels (, how-to-play, settings, credits)
 * built from the procedurally generated ui_ticket / ui_button textures.
 */
export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this.cameras.main.setBackgroundColor(COLORS.woodDeep);
  
    // Background
    const bg = this.add.image(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      'bg_kioskking_menu'
    ).setDisplaySize(GAME_WIDTH, GAME_HEIGHT);
    
    // Slow cinematic movement
    this.tweens.add({
      targets: bg,
      y: GAME_HEIGHT / 2 - 8,
      scaleX: 1.02,
      scaleY: 1.02,
      duration: 10000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
    
    // Slow breathing zoom
    this.tweens.add({
      targets: bg,
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 12000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  
    // Dark overlay
    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x000000,
      0.18
    );
  
    this._buildLogo();
    this._buildButtons();
    this._buildPanelsRoot();
  
    this.soundManager = this.game.registry.get('soundManager');
  }

  _buildLogo() {
    const logo = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.13, 'KIOSKKING', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '76px',
      fontStyle: '700',
      color: '#ffc93c',
      stroke: '#160f0b',
      strokeThickness: 10,
    }).setOrigin(0.5);

    const sub = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT * 0.18 + 66, 'S L I C E   F R E N Z Y', {
      fontFamily: 'Rubik, sans-serif',
      fontSize: '28px',
      fontStyle: '600',
      color: '#ff6a2b',
      letterSpacing: 4,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: logo,
      y: logo.y - 10,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });

    // Neon flicker signature effect.
    this.tweens.add({
      targets: [logo, sub],
      alpha: { from: 1, to: 0.82 },
      duration: 90,
      yoyo: true,
      repeat: 3,
      delay: 600,
      repeatDelay: 2400,
      loop: -1,
    });

    popIn(this, logo, { duration: 500 });
    popIn(this, sub, { delay: 120, duration: 400 });
  }

  _makeButton(y, label, onTap, { small = false } = {}) {
    const container = this.add.container(GAME_WIDTH / 2, y);
    const bg = this.add.image(0, 0, 'ui_button').setDisplaySize(small ? 240 : 320, small ? 76 : 96);
    const text = this.add.text(0, 0, label, {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: small ? '26px' : '32px',
      fontStyle: '600',
      color: '#fbefdd',
    }).setOrigin(0.5);
    container.add([bg, text]);
    container.setSize(bg.displayWidth, bg.displayHeight);
    container.setInteractive({ useHandCursor: true });
    pressFeedback(this, container);
    container.on('pointerup', () => {
      this.soundManager?.playUiTap();
      onTap();
    });
    popIn(this, container, { delay: 80 });
    return container;
  }

  _buildButtons() {
    const startY = GAME_HEIGHT * 0.63;
    const gap = 108;

    this._makeButton(startY, 'PLAY', () => this._startGame());
    this._makeButton(startY + gap, 'HOW TO PLAY', () => this._openPanel('howto'));
    this._makeButton(startY + gap * 2, 'SETTINGS', () => this._openPanel('settings'));

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 30, 'Credits', {
          fontFamily: 'Rubik, sans-serif',
          fontSize: '20px',
          color: '#8a7a63',
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerup', () => this._openPanel('credits'));
  }

  _startGame() {
    this.cameras.main.fadeOut(220, 22, 16, 11);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('GameScene');
    });
  }

  _buildPanelsRoot() {
    this.panelsRoot = this.add.container(0, 0).setDepth(100).setVisible(false);
    const overlay = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.6)
      .setInteractive();
    overlay.on('pointerup', () => this._closePanel());
    this.panelsRoot.add(overlay);

    this.panelBody = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    this.panelsRoot.add(this.panelBody);
  }

  _clearPanelBody() {
    this.panelBody.removeAll(true);
  }

  _openPanel(kind) {
    this.soundManager?.playUiTap();
    this._clearPanelBody();
    this.panelsRoot.setVisible(true);

    const card = this.add.image(0, 0, 'ui_ticket').setDisplaySize(560, 760);
    this.panelBody.add(card);

    const closeBtn = this.add.text(230, -330, '✕', {
      fontFamily: 'Rubik, sans-serif', fontSize: '34px', color: '#241914', fontStyle: 'bold',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerup', () => this._closePanel());
    this.panelBody.add(closeBtn);

    if (kind === 'howto') this._renderHowToPanel();
    if (kind === 'settings') this._renderSettingsPanel();
    if (kind === 'credits') this._renderCreditsPanel();

    popIn(this, this.panelBody, { duration: 260 });
  }

  _closePanel() {
    this.tweens.add({
      targets: this.panelBody,
      scale: 0,
      duration: 180,
      ease: 'Back.In',
      onComplete: () => this.panelsRoot.setVisible(false),
    });
  }

  _panelTitle(text) {
    const t = this.add.text(0, -320, text, {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '32px',
      fontStyle: '700',
      color: '#241914',
    }).setOrigin(0.5);
    this.panelBody.add(t);
    return t;
  }
  _renderHowToPanel() {
    this._panelTitle('HOW TO PLAY');
    const lines = [
      'Swipe across the screen to slice flying food.',
      'Every food item scores points - shakes and',
      'mocktails score the most.',
      '',
      'Golden items are rare and worth 100 points.',
      'Avoid slicing bombs - they cost a life!',
      '',
      'Build combos by slicing quickly without pausing.',
      'You have 3 lives and 60 seconds. Good luck, Chef!',
    ];
    lines.forEach((line, i) => {
      this.panelBody.add(this.add.text(0, -240 + i * 34, line, {
        fontFamily: 'Rubik, sans-serif', fontSize: '19px', color: '#241914', align: 'center',
      }).setOrigin(0.5));
    });
  }

  _renderSettingsPanel() {
    this._panelTitle('SETTINGS');
    const settings = Storage.getSettings();
    const rows = [
      { key: 'soundOn', label: 'SOUND' },
      { key: 'musicOn', label: 'MUSIC' },
      { key: 'vibrationOn', label: 'VIBRATION' },
    ];
    rows.forEach((row, i) => {
      const y = -180 + i * 90;
      this.panelBody.add(this.add.text(-200, y, row.label, {
        fontFamily: 'Rubik, sans-serif', fontSize: '24px', fontStyle: '600', color: '#241914',
      }).setOrigin(0, 0.5));

      const toggle = this.add.container(180, y);
      const track = this.add.rectangle(0, 0, 90, 42, settings[row.key] ? 0xff6a2b : 0x8a7a63, 1).setOrigin(0.5);
      track.setStrokeStyle(2, 0x241914, 0.4);
      const knob = this.add.circle(settings[row.key] ? 22 : -22, 0, 17, 0xfbefdd);
      toggle.add([track, knob]);
      toggle.setSize(90, 42);
      toggle.setInteractive({ useHandCursor: true });
      toggle.on('pointerup', () => {
        settings[row.key] = !settings[row.key];
        Storage.setSettings(settings);
        this.tweens.add({ targets: knob, x: settings[row.key] ? 22 : -22, duration: 140, ease: 'Cubic.Out' });
        track.setFillStyle(settings[row.key] ? 0xff6a2b : 0x8a7a63);
        if (row.key === 'soundOn') this.soundManager?.setMuted(!settings.soundOn);
        this.soundManager?.playUiTap();
      });
      this.panelBody.add(toggle);
    });
  }

  _renderCreditsPanel() {
    this._panelTitle('CREDITS');
    const lines = [
      'KIOSKKING Slice Frenzy',
      '',
      'Design & Engineering',
      'The KIOSKKING Team',
      '',
      'Built with React, Vite & Phaser 3',
      '',
      'Thank you for playing!',
    ];
    lines.forEach((line, i) => {
      this.panelBody.add(this.add.text(0, -220 + i * 34, line, {
        fontFamily: 'Rubik, sans-serif', fontSize: '20px', color: '#241914', align: 'center',
      }).setOrigin(0.5));
    });
  }
}
