/**
 * Config.js
 * Single source of truth for every tunable number in the game.
 * Nothing gameplay-related should be hard-coded outside this file.
 */

export const GAME_WIDTH = 720;
export const GAME_HEIGHT = 1280;

export const ROUND_DURATION_SECONDS = 60;
export const STARTING_LIVES = 3;

export const COLORS = {
  wood: 0x241914,
  woodDeep: 0x160f0b,
  steel: 0x2e3238,
  steelLight: 0x444a52,
  ember: 0xff6a2b,
  emberDark: 0xcc4b16,
  cheese: 0xffc93c,
  chili: 0xe8412c,
  paper: 0xfbefdd,
  paperDim: 0xd8c9ab,
};

export const FOOD_TYPES = {
  burger: {
    key: 'burger',
    texture: 'food_burger',
    cutLeft: 'food_burger_cut_left',
    cutRight: 'food_burger_cut_right',
    score: 10,
    radius: 62,
    color: 0xd98a3d,
    accentColor: 0x6b3a1a,
  },

  veg_momo: {
    key: 'veg_momo',
    texture: 'food_veg_momo',
    cutLeft: 'food_veg_momo_cut_left',
    cutRight: 'food_veg_momo_cut_right',
    score: 15,
    radius: 46,
    color: 0xf1e2c4,
    accentColor: 0xb98a4e,
  },

  chicken_momo: {
    key: 'chicken_momo',
    texture: 'food_chicken_momo',
    cutLeft: 'food_chicken_momo_cut_left',
    cutRight: 'food_chicken_momo_cut_right',
    score: 15,
    radius: 46,
    color: 0xeccf9e,
    accentColor: 0xa9702f,
  },

  fries: {
    key: 'fries',
    texture: 'food_fries',
    cutLeft: 'food_fries_cut_left',
    cutRight: 'food_fries_cut_right',
    score: 8,
    radius: 50,
    color: 0xffcf4d,
    accentColor: 0xc23b1f,
  },

  pizza: {
    key: 'pizza',
    texture: 'food_pizza',
    cutLeft: 'food_pizza_cut_left',
    cutRight: 'food_pizza_cut_right',
    score: 18,
    radius: 58,
    color: 0xffb648,
    accentColor: 0xd3401f,
  },

  coffee: {
    key: 'coffee',
    texture: 'food_coffee',
    cutLeft: 'food_coffee_cut_left',
    cutRight: 'food_coffee_cut_right',
    score: 12,
    radius: 50,
    color: 0x8c6239,
    accentColor: 0x5c3b1e,
  },

  shake: {
    key: 'shake',
    texture: 'food_shake',
    cutLeft: 'food_shake_cut_left',
    cutRight: 'food_shake_cut_right',
    score: 20,
    radius: 54,
    color: 0xffe1ea,
    accentColor: 0xff6f9c,
  },

  mocktail: {
    key: 'mocktail',
    texture: 'food_mocktail',
    cutLeft: 'food_mocktail_cut_left',
    cutRight: 'food_mocktail_cut_right',
    score: 20,
    radius: 54,
    color: 0x7de8c8,
    accentColor: 0x1f9e7a,
  },
};
export const GOLDEN_FOOD_TYPES = {
  burger: {
    key: 'golden_burger',
    texture: 'golden_burger',
    cutLeft: 'golden_burger_cut_left',
    cutRight: 'golden_burger_cut_right',
    score: 50,
    radius: 62,
    accentColor: 0xffd700,
  },

  veg_momo: {
    key: 'golden_veg_momo',
    texture: 'golden_veg_momo',
    cutLeft: 'golden_veg_momo_cut_left',
    cutRight: 'golden_veg_momo_cut_right',
    score: 50,
    radius: 46,
    accentColor: 0xffd700,
  },

  chicken_momo: {
    key: 'golden_chicken_momo',
    texture: 'golden_chicken_momo',
    cutLeft: 'golden_chicken_momo_cut_left',
    cutRight: 'golden_chicken_momo_cut_right',
    score: 50,
    radius: 46,
    accentColor: 0xffd700,
  },

  fries: {
    key: 'golden_fries',
    texture: 'golden_fries',
    cutLeft: 'golden_fries_cut_left',
    cutRight: 'golden_fries_cut_right',
    score: 50,
    radius: 50,
    accentColor: 0xffd700,
  },

  pizza: {
    key: 'golden_pizza',
    texture: 'golden_pizza',
    cutLeft: 'golden_pizza_cut_left',
    cutRight: 'golden_pizza_cut_right',
    score: 50,
    radius: 58,
    accentColor: 0xffd700,
  },
};

export const BOMB_CONFIG = {
  key: 'bomb',
  radius: 56,
  color: 0x2b2b2b,
  fuseColor: 0xff6a2b
};
export const ICE_CUBE = {
  key: 'ice_cube',
  texture: 'food_ice_cube',
  cutLeft: 'food_ice_cube_cut_left',
  cutRight: 'food_ice_cube_cut_right',
  score: 0,
  radius: 50,
};
export const COMBO_THRESHOLDS = [
  { count: 2, label: 'AWESOME', color: '#ffc93c' },
  { count: 5, label: 'GREAT', color: '#ff9f2b' },
  { count: 10, label: 'EXCELLENT', color: '#ff6a2b' },
  { count: 20, label: 'LEGENDARY', color: '#e8412c' },
  { count: 50, label: 'GOD LIKE', color: '#ffffff' },
];

export const DIFFICULTY_STEP_SECONDS = 10;
export const DIFFICULTY_CURVE = {
  // index = floor(elapsed / DIFFICULTY_STEP_SECONDS), clamps to last entry
  spawnIntervalMs: [1100, 1000, 900, 820, 750, 700, 650],
  minLaunchSpeed: [900, 950, 1000, 1050, 1100, 1150, 1200],
  maxLaunchSpeed: [1150, 1220, 1300, 1380, 1450, 1520, 1600],
  bombChance: [0.06, 0.08, 0.1, 0.12, 0.14, 0.16, 0.18],
  goldenChance: [0.05, 0.06, 0.07, 0.08, 0.09, 0.1, 0.11],
  maxSimultaneous: [2, 2, 3, 3, 4, 4, 5],
};

export const SPECIAL_MODES = {
  fever: { durationMs: 6000, scoreMultiplier: 2, spawnRateMultiplier: 1.6, triggerCombo: 10 },
  goldenRain: { durationMs: 5000, goldenChanceOverride: 0.6 },
  slowMotion: { durationMs: 4000, timeScale: 0.45 },
  doubleScore: { durationMs: 6000, scoreMultiplier: 2 },
};

export const REWARD_MESSAGE = 'Better luck next time!';

export const STORAGE_KEYS = {
  highScore: 'kk_high_score',
  settings: 'kk_settings',
  playerName: 'kk_player_name',
};

export const DEFAULT_SETTINGS = {
  soundOn: true,
  musicOn: true,
  vibrationOn: true,
};

export const PHYSICS_GRAVITY_Y = 1500;
