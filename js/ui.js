// UI & HUD management module
(function (global) {
  class UIManager {
    constructor() {
      this.hudLevel = document.getElementById("hud-level");
      this.hudCoins = document.getElementById("hud-coins");
      this.hudScore = document.getElementById("hud-score");
      this.hudLives = document.getElementById("hud-lives");

      this.overlay = document.getElementById("overlay");
      this.overlayTitle = document.getElementById("overlay-title");
      this.overlaySubtitle = document.getElementById("overlay-subtitle");
      this.overlayBtn = document.getElementById("overlay-btn");
    }

    updateHUD({ level, coinsCollected, totalCoins, score, lives }) {
      this.hudLevel.textContent = level;
      this.hudCoins.textContent = `${coinsCollected} / ${totalCoins}`;
      this.hudScore.textContent = score;
      this.hudLives.textContent = lives;
    }

    showOverlay(title, subtitle, buttonText, onAction) {
      this.overlayTitle.textContent = title;
      this.overlaySubtitle.textContent = subtitle;
      this.overlayBtn.textContent = buttonText;
      this.overlayBtn.onclick = onAction;
      this.overlay.classList.remove("hidden");
    }

    hideOverlay() {
      this.overlay.classList.add("hidden");
    }
  }

  global.UIManager = UIManager;
})(window);
