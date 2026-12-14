import Phaser from 'phaser';
import { FOOD_TYPES, GOLDEN_FOOD_TYPES, BOMB_CONFIG, ICE_CUBE, COLORS, GAME_WIDTH, GAME_HEIGHT } from '../Config.js';
import bgKioskMenu from '../assets/backgrounds/bg_kioskking_menu.png';
/**
 * BootScene.js
 * The entire visual identity of KIOSKKING is generated at runtime with
 * Phaser Graphics -> generateTexture calls. This keeps the project fully
 * self-contained (no binary art pipeline required) while still producing
 * a distinct, readable silhouette per food type.
 */
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }
  preload() {
    // Bomb
    this.load.image('bomb', '/assets/foods/bomb.png');
  
    // =========================
    // Normal Food
    // =========================
  
    // Burger
    this.load.image('food_burger', '/assets/foods/food_burger.png');
    this.load.image('food_burger_cut_left', '/assets/foods/food_burger_cut_left.png');
    this.load.image('food_burger_cut_right', '/assets/foods/food_burger_cut_right.png');
  
    // Veg Momo
    this.load.image('food_veg_momo', '/assets/foods/food_veg_momo.png');
    this.load.image('food_veg_momo_cut_left', '/assets/foods/food_veg_momo_cut_left.png');
    this.load.image('food_veg_momo_cut_right', '/assets/foods/food_veg_momo_cut_right.png');
  
    // Chicken Momo
    this.load.image('food_chicken_momo', '/assets/foods/food_chicken_momo.png');
    this.load.image('food_chicken_momo_cut_left', '/assets/foods/food_chicken_momo_cut_left.png');
    this.load.image('food_chicken_momo_cut_right', '/assets/foods/food_chicken_momo_cut_right.png');
  
    // Fries
    this.load.image('food_fries', '/assets/foods/food_fries.png');
    this.load.image('food_fries_cut_left', '/assets/foods/food_fries_cut_left.png');
    this.load.image('food_fries_cut_right', '/assets/foods/food_fries_cut_right.png');
  
    // Pizza
    this.load.image('food_pizza', '/assets/foods/food_pizza.png');
    this.load.image('food_pizza_cut_left', '/assets/foods/food_pizza_cut_left.png');
    this.load.image('food_pizza_cut_right', '/assets/foods/food_pizza_cut_right.png');
  
    // Coffee
    this.load.image('food_coffee', '/assets/foods/food_coffee.png');
    this.load.image('food_coffee_cut_left', '/assets/foods/food_coffee_cut_left.png');
    this.load.image('food_coffee_cut_right', '/assets/foods/food_coffee_cut_right.png');
  
    // Shake
    this.load.image('food_shake', '/assets/foods/food_shake.png');
    this.load.image('food_shake_cut_left', '/assets/foods/food_shake_cut_left.png');
    this.load.image('food_shake_cut_right', '/assets/foods/food_shake_cut_right.png');
  
    // Mocktail
    this.load.image('food_mocktail', '/assets/foods/food_mocktail.png');
    this.load.image('food_mocktail_cut_left', '/assets/foods/food_mocktail_cut_left.png');
    this.load.image('food_mocktail_cut_right', '/assets/foods/food_mocktail_cut_right.png');
  
    // =========================
    // Golden Food
    // =========================
  
    // Golden Burger
    this.load.image('golden_burger', '/assets/foods/golden_burger.png');
    this.load.image('golden_burger_cut_left', '/assets/foods/golden_burger_cut_left.png');
    this.load.image('golden_burger_cut_right', '/assets/foods/golden_burger_cut_right.png');
  
    // Golden Veg Momo
    this.load.image('golden_veg_momo', '/assets/foods/golden_veg_momo.png');
    this.load.image('golden_veg_momo_cut_left', '/assets/foods/golden_veg_momo_cut_left.png');
    this.load.image('golden_veg_momo_cut_right', '/assets/foods/golden_veg_momo_cut_right.png');
  
    // Golden Chicken Momo
    this.load.image('golden_chicken_momo', '/assets/foods/golden_chicken_momo.png');
    this.load.image('golden_chicken_momo_cut_left', '/assets/foods/golden_chicken_momo_cut_left.png');
    this.load.image('golden_chicken_momo_cut_right', '/assets/foods/golden_chicken_momo_cut_right.png');
  
    // Golden Fries
    this.load.image('golden_fries', '/assets/foods/golden_fries.png');
    this.load.image('golden_fries_cut_left', '/assets/foods/golden_fries_cut_left.png');
    this.load.image('golden_fries_cut_right', '/assets/foods/golden_fries_cut_right.png');
  
    // Golden Pizza
    this.load.image('golden_pizza', '/assets/foods/golden_pizza.png');
    this.load.image('golden_pizza_cut_left', '/assets/foods/golden_pizza_cut_left.png');
    this.load.image('golden_pizza_cut_right', '/assets/foods/golden_pizza_cut_right.png');
  
    // =========================
    // Ice Cube
    // =========================
  
    this.load.image('food_ice_cube', '/assets/foods/food_ice_cube.png');
    this.load.image('food_ice_cube_cut_left', '/assets/foods/food_ice_cube_cut_left.png');
    this.load.image('food_ice_cube_cut_right', '/assets/foods/food_ice_cube_cut_right.png');

    // =========================
    // Background
    // =========================
  
    this.load.image('bg_kioskking_menu', bgKioskMenu);
  }
  create() {
    this._generateBackground();
  
    // Keep only procedural assets that don't have PNGs
    this._generateParticleTextures();
    this._generateUiTextures();
  
    this.game.events.emit('kk-assets-ready');
    this.scene.start('MenuScene');
  }

  _g() {
    return this.make.graphics({ x: 0, y: 0, add: false });
  }

  _generateBackground() {
    const g = this._g();
    const w = GAME_WIDTH;
    const h = GAME_HEIGHT;

    // Base wood-and-steel kitchen gradient (approximated with banded rects).
    const bands = 24;
    for (let i = 0; i < bands; i++) {
      const t = i / bands;
      const topColor = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(0x2c1f16),
        Phaser.Display.Color.ValueToColor(COLORS.woodDeep),
        bands,
        i
      );
      g.fillStyle(Phaser.Display.Color.GetColor(topColor.r, topColor.g, topColor.b), 1);
      g.fillRect(0, (h / bands) * i, w, h / bands + 1);
    }

    // Steel prep counter along the bottom third.
    g.fillStyle(COLORS.steel, 1);
    g.fillRect(0, h * 0.72, w, h * 0.28);
    g.fillStyle(COLORS.steelLight, 0.5);
    for (let x = 0; x < w; x += 40) {
      g.fillRect(x, h * 0.72, 2, h * 0.28);
    }
    g.fillStyle(0x000000, 0.25);
    g.fillRect(0, h * 0.72, w, 8);

    // Wooden counter edge highlight.
    g.fillStyle(0x4a3320, 1);
    g.fillRect(0, h * 0.7, w, h * 0.02);

    // Neon sign glow arcs behind the play area.
    g.fillStyle(COLORS.ember, 0.08);
    g.fillCircle(w * 0.2, h * 0.16, 220);
    g.fillStyle(COLORS.cheese, 0.07);
    g.fillCircle(w * 0.8, h * 0.22, 260);
    g.fillStyle(COLORS.chili, 0.06);
    g.fillCircle(w * 0.5, h * 0.08, 300);

    // Hanging lights.
    for (let i = 0; i < 5; i++) {
      const lx = (w / 5) * i + w / 10;
      g.lineStyle(3, 0x1a1210, 1);
      g.lineBetween(lx, 0, lx, 60);
      g.fillStyle(COLORS.cheese, 0.9);
      g.fillCircle(lx, 64, 10);
      g.fillStyle(COLORS.cheese, 0.25);
      g.fillCircle(lx, 64, 26);
    }

    g.generateTexture('bg_kitchen', w, h);
    g.destroy();
  }

  _drawBaseDisc(g, r, color, accent) {
    g.fillStyle(0x000000, 0.22);
    g.fillEllipse(r, r * 2 - r * 0.18, r * 1.6, r * 0.5);
    g.fillStyle(color, 1);
    g.fillCircle(r, r, r);
    g.fillStyle(0xffffff, 0.16);
    g.fillEllipse(r - r * 0.28, r - r * 0.32, r * 0.9, r * 0.5);
    const strokeW = Math.max(2, r * 0.06);
    g.lineStyle(strokeW, accent, 0.9);
    g.strokeCircle(r, r, r - strokeW / 2);
  }

  _foodDrawFns = {
    burger: (g, r, type) => {

      // Shadow
      g.fillStyle(0x000000,0.28);
      g.fillEllipse(r,r*1.88,r*1.45,r*0.30);
  
      // Bottom Bun
      g.fillStyle(0xf4bf63,1);
      g.fillEllipse(r,r*1.42,r*1.45,r*0.62);
  
      // Cheese
      g.fillStyle(0xffd948,1);
      g.fillRoundedRect(
          r-r*0.55,
          r*1.08,
          r*1.10,
          r*0.22,
          r*0.05
      );
  
      // Cheese drip
      g.fillTriangle(
          r-r*0.18,
          r*1.28,
          r-r*0.04,
          r*1.28,
          r-r*0.10,
          r*1.42
      );
  
      g.fillTriangle(
          r+r*0.12,
          r*1.28,
          r+r*0.28,
          r*1.28,
          r+r*0.20,
          r*1.47
      );
  
      // Patty
      g.fillStyle(0x5a2d12,1);
      g.fillEllipse(
          r,
          r*1.05,
          r*1.45,
          r*0.36
      );
  
      // Lettuce
      g.fillStyle(0x41a441,1);
  
      for(let i=0;i<8;i++){
  
          g.fillCircle(
              r-r*0.62+i*r*0.18,
              r*0.95,
              r*0.08
          );
  
      }
  
      // Tomato
      g.fillStyle(0xd3322f,1);
  
      g.fillEllipse(
          r-r*0.25,
          r*0.88,
          r*0.30,
          r*0.12
      );
  
      g.fillEllipse(
          r+r*0.22,
          r*0.90,
          r*0.28,
          r*0.12
      );
  
      // Top Bun
      g.fillStyle(0xe7a94f,1);
  
      g.fillEllipse(
          r,
          r*0.58,
          r*1.55,
          r*0.86
      );
  
      // Highlight
      g.fillStyle(0xffffff,0.16);
  
      g.fillEllipse(
          r-r*0.18,
          r*0.42,
          r*0.72,
          r*0.28
      );
  
      // Sesame Seeds
      g.fillStyle(0xfff6d4,1);
  
      const seeds=[
          [-0.35,-0.05],
          [-0.15,-0.18],
          [0.05,-0.12],
          [0.28,-0.06],
          [0.18,0.05],
          [-0.22,0.10],
          [0.38,0.12],
          [0.00,0.16]
      ];
  
      seeds.forEach(s=>{
  
          g.fillEllipse(
              r+s[0]*r,
              r*0.58+s[1]*r,
              r*0.08,
              r*0.04
          );
  
      });
  
      // Outline
      g.lineStyle(2,type.accentColor,0.9);
  
      g.strokeEllipse(
          r,
          r*0.58,
          r*1.55,
          r*0.86
      );
  
  },
    vegMomo: (g, r, type) => {
      this._drawBaseDisc(g, r, type.color, type.accentColor);
      g.lineStyle(Math.max(2, r * 0.05), type.accentColor, 0.8);
      for (let i = -2; i <= 2; i++) {
        g.beginPath();
        g.moveTo(r + i * r * 0.32, r * 0.25);
        g.lineTo(r, r);
        g.strokePath();
      }
      g.fillStyle(0x4a8f3c, 1);
      g.fillCircle(r, r, r * 0.22);
    },
    chickenMomo: (g, r, type) => {
      this._drawBaseDisc(g, r, type.color, type.accentColor);
      g.lineStyle(Math.max(2, r * 0.05), type.accentColor, 0.8);
      for (let i = -2; i <= 2; i++) {
        g.beginPath();
        g.moveTo(r + i * r * 0.32, r * 0.25);
        g.lineTo(r, r);
        g.strokePath();
      }
      g.fillStyle(0xb5651d, 1);
      g.fillCircle(r, r, r * 0.22);
    },
    fries: (g, r, type) => {
      g.fillStyle(0x000000, 0.2);
      g.fillEllipse(r, r * 1.85, r * 1.5, r * 0.4);
      g.fillStyle(type.accentColor, 1);
      g.fillTriangle(r * 0.35, r * 1.9, r * 1.65, r * 1.9, r, r * 0.55);
      g.fillStyle(0xffffff, 0.12);
      g.fillTriangle(r * 0.5, r * 1.85, r * 1.1, r * 1.85, r * 0.85, r * 0.7);
      for (let i = -3; i <= 3; i++) {
        g.fillStyle(type.color, 1);
        g.fillRoundedRect(r + i * r * 0.16 - r * 0.05, r * 0.1, r * 0.1, r * 1.1, r * 0.04);
      }
    },
    shake: (g, r, type) => {
      g.fillStyle(0x000000, 0.2);
      g.fillEllipse(r, r * 1.9, r * 1.3, r * 0.3);
      g.fillStyle(type.accentColor, 1);
      g.fillRoundedRect(r * 0.35, r * 0.5, r * 1.3, r * 1.35, r * 0.35);
      g.fillStyle(type.color, 1);
      g.fillRoundedRect(r * 0.35, r * 0.5, r * 1.3, r * 0.55, r * 0.3);
      g.fillStyle(0xffffff, 0.9);
      g.fillRoundedRect(r * 0.9, r * 0.1, r * 0.16, r * 0.6, r * 0.08);
      g.fillStyle(0xe8412c, 1);
      g.fillCircle(r * 0.95, r * 0.15, r * 0.12);
    },
    mocktail: (g, r, type) => {
      g.fillStyle(0x000000, 0.2);
      g.fillEllipse(r, r * 1.9, r * 1.2, r * 0.3);
      g.fillTriangle(r * 0.4, r * 0.55, r * 1.6, r * 0.55, r, r * 1.75);
      g.fillStyle(type.color, 0.92);
      g.fillTriangle(r * 0.55, r * 0.85, r * 1.45, r * 0.85, r, r * 1.65);
      g.fillStyle(type.accentColor, 1);
      g.fillRect(r - r * 0.05, r * 0.1, r * 0.1, r * 0.5);
      g.fillStyle(0xffe1ea, 1);
      g.fillCircle(r * 0.8, r * 0.95, r * 0.08);
    },
    boba: (g, r, type) => {
      g.fillStyle(0x000000, 0.2);
      g.fillEllipse(r, r * 1.9, r * 1.3, r * 0.3);
      g.fillStyle(type.accentColor, 1);
      g.fillRoundedRect(r * 0.32, r * 0.4, r * 1.36, r * 1.5, r * 0.3);
      g.fillStyle(type.color, 0.9);
      g.fillRoundedRect(r * 0.32, r * 0.55, r * 1.36, r * 1.2, r * 0.28);
      g.fillStyle(0x2b1c12, 1);
      for (let i = 0; i < 6; i++) {
        g.fillCircle(r * 0.6 + (i % 3) * r * 0.35, r * 1.5 + Math.floor(i / 3) * r * 0.22, r * 0.08);
      }
      g.fillStyle(0xffffff, 0.8);
      g.fillRect(r * 0.95, r * 0.05, r * 0.1, r * 0.4);
    },
    pizza: (g, r, type) => {
      g.fillStyle(0x000000, 0.2);
      g.fillEllipse(r, r * 1.85, r * 1.5, r * 0.35);
      g.fillStyle(0xe8c27a, 1);
      g.fillTriangle(r * 0.15, r * 1.8, r * 1.85, r * 1.8, r, r * 0.2);
      g.fillStyle(type.color, 1);
      g.fillTriangle(r * 0.3, r * 1.65, r * 1.7, r * 1.65, r, r * 0.42);
      g.fillStyle(type.accentColor, 1);
      g.fillCircle(r * 0.75, r * 0.95, r * 0.11);
      g.fillCircle(r * 1.2, r * 1.1, r * 0.11);
      g.fillCircle(r * 0.95, r * 1.35, r * 0.11);
    },
  };
  _generateFoodTextures() {
    Object.values(FOOD_TYPES).forEach((type) => {
  
      // Burger is loaded from PNG, so don't generate it.
      if (type.key === 'burger') {
        return;
      }
  
      const size = type.radius * 2;
      const g = this._g();
      const drawFn = this._foodDrawFns[type.key];
  
      if (drawFn) {
        drawFn(g, type.radius, type);
      }
  
      g.generateTexture(`food_${type.key}`, size, size);
      g.destroy();
    });
  }
  _generateGoldenTextures() {
    Object.entries(GOLDEN_FOOD_TYPES).forEach(([baseKey, golden]) => {
      const baseType = FOOD_TYPES[baseKey];
  
      if (!baseType) {
        console.warn(`Missing base food for ${baseKey}`);
        return;
      }
  
      const size = golden.radius * 2;
      const g = this._g();
  
      const drawFn = this._foodDrawFns[baseType.key];
  
      const goldenType = {
        ...baseType,
        color: 0xffd76a,
        accentColor: 0xb8860b,
      };
  
      if (drawFn) {
        drawFn(g, golden.radius, goldenType);
      }
  
      g.lineStyle(
        Math.max(3, golden.radius * 0.08),
        0xfff2c2,
        0.95
      );
  
      g.strokeCircle(
        golden.radius,
        golden.radius,
        golden.radius - 3
      );
  
      g.generateTexture(golden.texture, size, size);
  
      g.destroy();
    });
  }

  _generateBombTextures() {
    const r = BOMB_CONFIG.radius;
    const g = this._g();
    g.fillStyle(0x000000, 0.25);
    g.fillEllipse(r, r * 1.92, r * 1.3, r * 0.3);
    g.fillStyle(BOMB_CONFIG.color, 1);
    g.fillCircle(r, r * 1.05, r * 0.92);
    g.fillStyle(0xffffff, 0.14);
    g.fillEllipse(r - r * 0.3, r * 0.78, r * 0.7, r * 0.4);
    g.lineStyle(Math.max(2, r * 0.05), 0x111111, 1);
    g.strokeCircle(r, r * 1.05, r * 0.92);
    g.fillStyle(0x1a1a1a, 1);
    g.fillRect(r - r * 0.08, r * 0.05, r * 0.16, r * 0.25);
    g.generateTexture('bomb_body', r * 2, r * 2.1);
    g.destroy();

    const fg = this._g();
    const fr = 16;
    fg.fillStyle(BOMB_CONFIG.fuseColor, 1);
    fg.fillCircle(fr, fr, fr);
    fg.fillStyle(0xffe89a, 0.8);
    fg.fillCircle(fr, fr, fr * 0.5);
    fg.generateTexture('bomb_fuse', fr * 2, fr * 2);
    fg.destroy();
  }

  _generateIceCubeTexture() {
    const r = ICE_CUBE.radius;
    const g = this._g();
    g.fillStyle(0x000000, 0.15);
    g.fillEllipse(r, r * 1.9, r * 1.3, r * 0.3);
    g.fillStyle(ICE_CUBE.color, 0.85);
    g.fillRoundedRect(r * 0.2, r * 0.2, r * 1.6, r * 1.6, r * 0.3);
    g.fillStyle(0xffffff, 0.6);
    g.fillRoundedRect(r * 0.35, r * 0.35, r * 0.6, r * 0.6, r * 0.15);
    g.lineStyle(Math.max(2, r * 0.05), 0xffffff, 0.9);
    g.strokeRoundedRect(r * 0.2, r * 0.2, r * 1.6, r * 1.6, r * 0.3);
    g.generateTexture('iceCube', r * 2, r * 2);
    g.destroy();
  }

  _generateParticleTextures() {
    const dot = this._g();
    dot.fillStyle(0xffffff, 1);
    dot.fillCircle(8, 8, 8);
    dot.generateTexture('particle_dot', 16, 16);
    dot.destroy();

    const spark = this._g();
    spark.fillStyle(0xffffff, 1);
    spark.fillTriangle(6, 0, 12, 12, 0, 12);
    spark.generateTexture('particle_spark', 12, 12);
    spark.destroy();

    const smoke = this._g();
    smoke.fillStyle(0xffffff, 0.5);
    smoke.fillCircle(12, 12, 12);
    smoke.generateTexture('particle_smoke', 24, 24);
    smoke.destroy();

    const star = this._g();
    star.fillStyle(0xffffff, 1);
    const cx = 10;
    const cy = 10;
    const spikes = 4;
    const outerR = 10;
    const innerR = 3.5;
    const points = [];
    for (let i = 0; i < spikes * 2; i++) {
      const radius = i % 2 === 0 ? outerR : innerR;
      const angle = (Math.PI / spikes) * i - Math.PI / 2;
      points.push(new Phaser.Geom.Point(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius));
    }
    star.fillPoints(points, true);
    star.generateTexture('particle_star', 20, 20);
    star.destroy();
  }

  _generateUiTextures() {
    // Rounded steel button base used across menu/UI scenes.
    const btn = this._g();
    btn.fillStyle(COLORS.steel, 1);
    btn.fillRoundedRect(0, 0, 320, 96, 20);
    btn.lineStyle(3, COLORS.ember, 0.9);
    btn.strokeRoundedRect(1.5, 1.5, 317, 93, 20);
    btn.fillStyle(0xffffff, 0.06);
    btn.fillRoundedRect(0, 0, 320, 44, { tl: 20, tr: 20, bl: 0, br: 0 });
    btn.generateTexture('ui_button', 320, 96);
    btn.destroy();

    const ticket = this._g();
    ticket.fillStyle(COLORS.paper, 1);
    ticket.fillRoundedRect(0, 0, 420, 180, 14);
    for (let i = 0; i < 14; i++) {
      ticket.fillStyle(COLORS.woodDeep, 1);
      ticket.fillCircle(i * 30 + 15, 0, 7);
      ticket.fillCircle(i * 30 + 15, 180, 7);
    }
    ticket.generateTexture('ui_ticket', 420, 180);
    ticket.destroy();

    const heart = this._g();
    heart.fillStyle(COLORS.chili, 1);
    heart.fillCircle(9, 10, 9);
    heart.fillCircle(23, 10, 9);
    heart.fillTriangle(1, 13, 31, 13, 16, 32);
    heart.generateTexture('ui_heart', 32, 32);
    heart.destroy();

    const heartEmpty = this._g();
    heartEmpty.lineStyle(3, COLORS.paperDim, 0.6);
    heartEmpty.strokeCircle(9, 10, 8);
    heartEmpty.strokeCircle(23, 10, 8);
    heartEmpty.generateTexture('ui_heart_empty', 32, 32);
    heartEmpty.destroy();
  }
}
