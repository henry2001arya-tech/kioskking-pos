import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../Config.js';
import Storage from '../Storage.js';
import { popIn, pressFeedback } from '../Animations.js';

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  init(data) {
    this.result = {
      score: data.score || 0,
      highestCombo: data.highestCombo || 0,
      foodsSliced: data.foodsSliced || 0,
      accuracy: data.accuracy || 0,
      isHighScore: !!data.isHighScore,
    };
  }

  create() {
    this.soundManager = this.game.registry.get('soundManager');
    this.add
      .image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg_kioskking_menu')
      .setDisplaySize(GAME_WIDTH, GAME_HEIGHT);
  
    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x000000,
      0.45
    );
  
    const title = this.add
      .text(
        GAME_WIDTH / 2,
        GAME_HEIGHT * 0.12,
        'GAME OVER',
        {
          fontFamily: 'Fredoka, sans-serif',
          fontSize: '42px',
          fontStyle: '700',
          color: '#ffc93c',
          stroke: '#160f0b',
          strokeThickness: 8,
        }
      )
      .setOrigin(0.5);
  
    popIn(this, title, {
      duration: 350,
    });
  
  
    this._buildStatsCard();
    this._buildButtons();
    this._submitScore();
  }
  _statRow(container, y, label, value) {
    container.add(
      this.add
        .text(-220, y, label, {
          fontFamily: 'Rubik, sans-serif',
          fontSize: '22px',
          color: '#241914',
        })
        .setOrigin(0, 0.5)
    );

    container.add(
      this.add
        .text(220, y, `${value}`, {
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '24px',
          fontStyle: 'bold',
          color: '#cc4b16',
        })
        .setOrigin(1, 0.5)
    );
  }

  _buildStatsCard() {
    const container = this.add.container(
      GAME_WIDTH / 2,
      GAME_HEIGHT * 0.50
    );

    const card = this.add
      .image(0, 0, 'ui_ticket')
      .setDisplaySize(500, 320);

    container.add(card);

    const rows = [
      ['FINAL SCORE', this.result.score],
      ['HIGHEST COMBO', `${this.result.highestCombo}x`],
      ['FOODS SLICED', this.result.foodsSliced],
      ['ACCURACY', `${this.result.accuracy}%`],
    ];

    rows.forEach(([label, value], i) =>
      this._statRow(container, -90 + i * 55, label, value)
    );

    popIn(this, container, {
      delay: 150,
      duration: 320,
    });
  }


  _buildButtons() {
    const home = this._button(
      GAME_HEIGHT * 0.75,
      'SCORE BOARD',
      () => {
        // Always get the latest callback from React
        const onLeaderboard = this.game.registry.get('onLeaderboard');
  
        if (onLeaderboard) {
          onLeaderboard({
            score: this.result.score,
            highestCombo: this.result.highestCombo,
            foodsSliced: this.result.foodsSliced,
            accuracy: this.result.accuracy,
          });
          return;
        }
  
        this.scene.start('MenuScene');
      }
    );
  
    popIn(this, home, {
      delay: 380,
    });
  }
  _button(y, label, onTap) {
    const container = this.add.container(
      GAME_WIDTH / 2,
      y
    );

    const bg = this.add
      .image(0, 0, 'ui_button')
      .setDisplaySize(300, 84);

    const text = this.add
      .text(0, 0, label, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '26px',
        fontStyle: '600',
        color: '#fbefdd',
      })
      .setOrigin(0.5);

    container.add([bg, text]);

    container.setSize(300, 84);

    container.setInteractive({
      useHandCursor: true,
    });

    pressFeedback(this, container);

    container.on('pointerup', () => {
      this.soundManager?.playUiTap();
      onTap();
    });

    return container;
  }

  _submitScore() {
    Storage.getPlayerName();
  }
}