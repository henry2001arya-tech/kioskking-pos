import { COMBO_THRESHOLDS } from './Config.js';

/**
 * ComboManager.js
 * Tracks the current slice combo streak and expiry window, and reports
 * the highest threshold label reached (Awesome -> God Like).
 */
export default class ComboManager {
  constructor({ windowMs = 900, onComboStep, onComboBreak } = {}) {
    this.windowMs = windowMs;
    this.count = 0;
    this.best = 0;
    this.lastSliceAt = 0;
    this.onComboStep = onComboStep || (() => {});
    this.onComboBreak = onComboBreak || (() => {});
    this._breakTimer = null;
  }

  registerSlice(scene) {
    const now = scene.time.now;
    this.count += 1;
    this.best = Math.max(this.best, this.count);
    this.lastSliceAt = now;

    if (this._breakTimer) {
      this._breakTimer.remove(false);
    }
    this._breakTimer = scene.time.delayedCall(this.windowMs, () => this._break());

    const tier = this._matchTier(this.count);
    this.onComboStep(this.count, tier);
    return { count: this.count, tier };
  }

  _matchTier(count) {
    let matched = null;
    for (const tier of COMBO_THRESHOLDS) {
      if (count === tier.count) matched = tier;
    }
    return matched;
  }

  _break() {
    if (this.count > 0) {
      this.onComboBreak(this.count);
    }
    this.count = 0;
  }

  reset() {
    if (this._breakTimer) this._breakTimer.remove(false);
    this.count = 0;
    this.best = 0;
  }

  destroy() {
    if (this._breakTimer) this._breakTimer.remove(false);
  }
}
