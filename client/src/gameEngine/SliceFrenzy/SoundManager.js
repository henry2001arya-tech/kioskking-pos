import Storage from './Storage.js';

/**
 * SoundManager.js
 * All sound effects are synthesized in real time through the Web Audio API.
 * This keeps the project fully self-contained (no binary asset pipeline)
 * while still delivering distinct, punchy audio feedback per event.
 *
 * Every scheduled node is tracked and stopped/disconnected on destroy()
 * so no audio nodes leak between scenes or rounds.
 */
export default class SoundManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.activeNodes = new Set();
    this.muted = !Storage.getSettings().soundOn;
  }

  _ensureContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.8;
    this.masterGain.connect(this.ctx.destination);
  }

  resumeIfSuspended() {
    this._ensureContext();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain) {
      this.masterGain.gain.value = muted ? 0 : 0.8;
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  _track(node) {
    this.activeNodes.add(node);
    return node;
  }

  _untrack(node) {
    this.activeNodes.delete(node);
  }

  _tone({ freq = 440, endFreq = null, type = 'sine', duration = 0.2, volume = 0.5, delay = 0 }) {
    this._ensureContext();
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
    this._track(osc);
    osc.onended = () => {
      this._untrack(osc);
      osc.disconnect();
      gain.disconnect();
    };
    return osc;
  }

  _noiseBurst({ duration = 0.3, volume = 0.4, filterFreq = 1200, delay = 0 }) {
    this._ensureContext();
    const now = this.ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + duration + 0.02);
    this._track(noise);
    noise.onended = () => {
      this._untrack(noise);
      noise.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  playSlice() {
    this.resumeIfSuspended();
    this._noiseBurst({ duration: 0.12, volume: 0.35, filterFreq: 3200 });
    this._tone({ freq: 1400, endFreq: 300, type: 'sawtooth', duration: 0.14, volume: 0.18 });
  }

  playExplosion() {
    this.resumeIfSuspended();
    this._noiseBurst({ duration: 0.5, volume: 0.6, filterFreq: 700 });
    this._tone({ freq: 120, endFreq: 40, type: 'square', duration: 0.4, volume: 0.35 });
  }

  playCombo(step = 0) {
    this.resumeIfSuspended();
    const base = 520 + step * 60;
    this._tone({ freq: base, endFreq: base * 1.6, type: 'triangle', duration: 0.22, volume: 0.3 });
  }

  playCountdownTick() {
    this.resumeIfSuspended();
    this._tone({ freq: 880, type: 'square', duration: 0.08, volume: 0.25 });
  }

  playGameOver() {
    this.resumeIfSuspended();
    [660, 550, 440, 330].forEach((f, i) => {
      this._tone({ freq: f, type: 'triangle', duration: 0.3, volume: 0.28, delay: i * 0.14 });
    });
  }

  playVictory() {
    this.resumeIfSuspended();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this._tone({ freq: f, type: 'sine', duration: 0.35, volume: 0.3, delay: i * 0.1 });
    });
  }

  playReward() {
    this.resumeIfSuspended();
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      this._tone({ freq: f, type: 'sine', duration: 0.25, volume: 0.28, delay: i * 0.08 });
    });
  }

  playUiTap() {
    this.resumeIfSuspended();
    this._tone({ freq: 700, type: 'square', duration: 0.06, volume: 0.2 });
  }

  playGoldenSparkle() {
    this.resumeIfSuspended();
    this._tone({ freq: 1200, endFreq: 2000, type: 'sine', duration: 0.3, volume: 0.25 });
  }

  destroy() {
    this.activeNodes.forEach((node) => {
      try {
        node.stop();
      } catch (err) {
        /* already stopped */
      }
      try {
        node.disconnect();
      } catch (err) {
        /* already disconnected */
      }
    });
    this.activeNodes.clear();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
