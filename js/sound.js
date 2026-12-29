// Web Audio API synthesizer for game sound effects (no external audio files required)
(function (global) {
  class SoundFX {
    constructor(ui) {
      this.ui = ui;
      this.ctx = null;
    }

    _getCtx() {
      if (!this.ui.soundEnabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return this.ctx;
    }

    _tone(freq, duration, type = "sine", gainScale = 0.25) {
      const ctx = this._getCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      const vol = Math.max(0.001, this.ui.volume * gainScale);
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    }

    playMatch() {
      this._tone(523.25, 0.12, "triangle", 0.3);
      setTimeout(() => this._tone(659.25, 0.16, "triangle", 0.3), 70);
    }

    playMismatch() {
      this._tone(180, 0.14, "sawtooth", 0.15);
    }

    playOverheat() {
      this._tone(320, 0.12, "square", 0.12);
    }

    playSafeTemp() {
      this._tone(440, 0.14, "sine", 0.18);
    }

    playCoreDamaged() {
      this._tone(140, 0.2, "sawtooth", 0.2);
    }
  }

  global.SoundFX = SoundFX;
})(window);
