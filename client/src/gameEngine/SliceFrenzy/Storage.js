import { STORAGE_KEYS, DEFAULT_SETTINGS } from './Config.js';

/**
 * Storage.js
 * Thin wrapper around window.localStorage. Every read is defensive:
 * a corrupted or missing key never throws, it just falls back to a safe default.
 */
class StorageService {
  constructor() {
    this.available = this._checkAvailability();
  }

  _checkAvailability() {
    try {
      const testKey = '__kk_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return true;
    } catch (err) {
      return false;
    }
  }

  _get(key, fallback) {
    if (!this.available) return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  _set(key, value) {
    if (!this.available) return false;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  getHighScore() {
    return this._get(STORAGE_KEYS.highScore, 0);
  }

  setHighScore(score) {
    const current = this.getHighScore();
    if (score > current) {
      this._set(STORAGE_KEYS.highScore, score);
      return true;
    }
    return false;
  }

  getSettings() {
    return { ...DEFAULT_SETTINGS, ...this._get(STORAGE_KEYS.settings, {}) };
  }

  setSettings(partial) {
    const merged = { ...this.getSettings(), ...partial };
    this._set(STORAGE_KEYS.settings, merged);
    return merged;
  }

  getPlayerName() {
    return this._get(STORAGE_KEYS.playerName, 'Player');
  }

  setPlayerName(name) {
    this._set(STORAGE_KEYS.playerName, name.slice(0, 16));
  }

}

const Storage = new StorageService();
export default Storage;
