// UI, Main Menu, and Sound Settings management module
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

      this.menuMain = document.getElementById("menu-main");
      this.menuLevels = document.getElementById("menu-levels");
      this.menuHowTo = document.getElementById("menu-howto");
      this.menuSound = document.getElementById("menu-sound");
      this.levelList = document.getElementById("level-list");

      this.btnPlay = document.getElementById("btn-play");
      this.btnLevels = document.getElementById("btn-levels");
      this.btnHowTo = document.getElementById("btn-howto");
      this.btnSound = document.getElementById("btn-sound");
      this.btnRestart = document.getElementById("btn-restart");
      this.btnExit = document.getElementById("btn-exit");

      this.soundMuteToggle = document.getElementById("sound-mute-toggle");
      this.soundVolume = document.getElementById("sound-volume");

      this.soundEnabled = true;
      this.volume = 0.7;

      this._bindSubmenus();
    }

    _bindSubmenus() {
      this.btnLevels.addEventListener("click", () => this._showSection(this.menuLevels));
      this.btnHowTo.addEventListener("click", () => this._showSection(this.menuHowTo));
      this.btnSound.addEventListener("click", () => this._showSection(this.menuSound));

      document.querySelectorAll(".btn-back").forEach((btn) => {
        btn.addEventListener("click", () => this._showSection(this.menuMain));
      });

      this.soundMuteToggle.addEventListener("change", (e) => {
        this.soundEnabled = e.target.checked;
      });

      this.soundVolume.addEventListener("input", (e) => {
        this.volume = Number(e.target.value) / 100;
      });
    }

    _showSection(target) {
      [this.menuMain, this.menuLevels, this.menuHowTo, this.menuSound].forEach((sec) => {
        sec.classList.toggle("hidden", sec !== target);
      });
    }

    populateLevels(levels, onSelectLevel) {
      this.levelList.innerHTML = "";
      levels.forEach((lvl, index) => {
        const btn = document.createElement("button");
        btn.className = "btn btn-secondary";
        btn.textContent = lvl.name;
        btn.addEventListener("click", () => onSelectLevel(index));
        this.levelList.appendChild(btn);
      });
    }

    updateHUD({ level, coinsCollected, totalCoins, score, lives }) {
      this.hudLevel.textContent = level;
      this.hudCoins.textContent = `${coinsCollected} / ${totalCoins}`;
      this.hudScore.textContent = score;
      this.hudLives.textContent = lives;
    }

    showMainMenu({ onPlay }) {
      this.overlayTitle.textContent = "KILN-GLAZE PYROMETER";
      this.overlaySubtitle.textContent =
        "Navigate the pottery kiln, collect glaze orbs, and reach the exit portal.";
      this.btnPlay.textContent = "Play";
      this.btnPlay.onclick = onPlay;
      this.btnLevels.classList.remove("hidden");
      this.btnHowTo.classList.remove("hidden");
      this.btnSound.classList.remove("hidden");
      this.btnRestart.classList.add("hidden");
      this.btnExit.classList.add("hidden");
      this._showSection(this.menuMain);
      this.overlay.classList.remove("hidden");
    }

    showOverlay({ title, subtitle, primaryText, onPrimary, onRestart, onExit }) {
      this.overlayTitle.textContent = title;
      this.overlaySubtitle.textContent = subtitle;
      this.btnPlay.textContent = primaryText;
      this.btnPlay.onclick = onPrimary;

      this.btnLevels.classList.add("hidden");
      this.btnHowTo.classList.add("hidden");
      this.btnSound.classList.remove("hidden");

      this.btnRestart.classList.toggle("hidden", !onRestart);
      if (onRestart) this.btnRestart.onclick = onRestart;

      this.btnExit.classList.toggle("hidden", !onExit);
      if (onExit) this.btnExit.onclick = onExit;

      this._showSection(this.menuMain);
      this.overlay.classList.remove("hidden");
    }

    hideOverlay() {
      this.overlay.classList.add("hidden");
    }
  }

  global.UIManager = UIManager;
})(window);
