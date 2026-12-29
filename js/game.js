// Core game logic, state machine, physics, and loop
(function (global) {
  class Game {
    constructor({ canvas, input, renderer, ui, levels }) {
      this.canvas = canvas;
      this.input = input;
      this.renderer = renderer;
      this.ui = ui;
      this.levels = levels;

      this.gravity = 1500;
      this.moveSpeed = 280;
      this.jumpForce = -560;

      this.state = "menu"; // menu | playing | paused | gameover | victory
      this.levelIndex = 0;
      this.score = 0;
      this.lives = 3;
      this.elapsedTime = 0;
      this.lastFrameTime = 0;

      this.player = null;
      this.platforms = [];
      this.hazards = [];
      this.coins = [];
      this.goal = null;
      this.particles = [];

      this._loop = this._loop.bind(this);
    }

    init() {
      this.ui.populateLevels(this.levels, (index) => this.start(index));
      this.loadLevel(0);
      this.renderer.render(this._getRenderState());
      this.showMenu();
      requestAnimationFrame(this._loop);
    }

    showMenu() {
      this.state = "menu";
      this.ui.showMainMenu({
        onPlay: () => this.start(0)
      });
    }

    start(levelIndex = 0) {
      this.score = 0;
      this.lives = 3;
      this.loadLevel(levelIndex);
      this.state = "playing";
      this.ui.hideOverlay();
    }

    loadLevel(index) {
      this.levelIndex = index;
      const lvl = this.levels[index];
      this.platforms = lvl.platforms.map((p) => ({ ...p }));
      this.hazards = lvl.hazards.map((h) => ({ ...h }));
      this.coins = lvl.coins.map((c) => ({ ...c, collected: false }));
      this.goal = { ...lvl.goal };
      this.particles = [];

      this.player = {
        x: lvl.spawn.x,
        y: lvl.spawn.y,
        width: 28,
        height: 36,
        vx: 0,
        vy: 0,
        onGround: false,
        facing: 1
      };

      this._syncHUD();
    }

    _syncHUD() {
      const coinsCollected = this.coins.filter((c) => c.collected).length;
      this.ui.updateHUD({
        level: `${this.levelIndex + 1} / ${this.levels.length}`,
        coinsCollected,
        totalCoins: this.coins.length,
        score: this.score,
        lives: this.lives
      });
    }

    _spawnParticles(x, y, color, count = 12) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 60 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3 + Math.random() * 3,
          color,
          life: 0.4 + Math.random() * 0.2,
          maxLife: 0.6
        });
      }
    }

    _handlePlayerDeath() {
      this._spawnParticles(
        this.player.x + this.player.width / 2,
        this.player.y + this.player.height / 2,
        "#f43f5e",
        18
      );
      this.lives -= 1;
      this._syncHUD();

      if (this.lives <= 0) {
        this.state = "gameover";
        this.ui.showOverlay({
          title: "GAME OVER",
          subtitle: `Final Score: ${this.score}`,
          primaryText: "Play Again",
          onPrimary: () => this.start(this.levelIndex),
          onExit: () => this.showMenu()
        });
      } else {
        const spawn = this.levels[this.levelIndex].spawn;
        this.player.x = spawn.x;
        this.player.y = spawn.y;
        this.player.vx = 0;
        this.player.vy = 0;
      }
    }

    _update(dt) {
      if (this.input.isPausePressed()) {
        if (this.state === "playing") {
          this.state = "paused";
          this.ui.showOverlay({
            title: "PAUSED",
            subtitle: "Kiln chamber paused.",
            primaryText: "Resume",
            onPrimary: () => {
              this.state = "playing";
              this.ui.hideOverlay();
            },
            onRestart: () => this.start(this.levelIndex),
            onExit: () => this.showMenu()
          });
        } else if (this.state === "paused") {
          this.state = "playing";
          this.ui.hideOverlay();
        }
      }

      if (this.state !== "playing") {
        this.input.clearJustPressed();
        return;
      }

      this.elapsedTime += dt;
      const p = this.player;

      // Horizontal movement
      p.vx = 0;
      if (this.input.isLeft()) {
        p.vx = -this.moveSpeed;
        p.facing = -1;
      }
      if (this.input.isRight()) {
        p.vx = this.moveSpeed;
        p.facing = 1;
      }

      // Jump
      if (this.input.isJumpPressed() && p.onGround) {
        p.vy = this.jumpForce;
        p.onGround = false;
        this._spawnParticles(p.x + p.width / 2, p.y + p.height, "#38bdf8", 6);
      }

      // Gravity
      p.vy += this.gravity * dt;
      if (p.vy > 900) p.vy = 900;

      // Move & resolve collisions
      p.x += p.vx * dt;
      if (p.x < 0) p.x = 0;
      if (p.x + p.width > this.canvas.width) p.x = this.canvas.width - p.width;
      global.Collision.resolveHorizontal(p, this.platforms);

      p.y += p.vy * dt;
      global.Collision.resolveVertical(p, this.platforms);

      // Fall out of bounds
      if (p.y > this.canvas.height + 40) {
        this._handlePlayerDeath();
        this.input.clearJustPressed();
        return;
      }

      // Hazard collision
      for (const haz of this.hazards) {
        if (global.Collision.rectsOverlap(p, haz)) {
          this._handlePlayerDeath();
          this.input.clearJustPressed();
          return;
        }
      }

      // Coin collection
      for (const coin of this.coins) {
        if (!coin.collected && global.Collision.circleRectOverlap(coin, p)) {
          coin.collected = true;
          this.score += 100;
          this._spawnParticles(coin.x, coin.y, "#facc15", 10);
          this._syncHUD();
        }
      }

      // Goal portal check
      const allCollected = this.coins.every((c) => c.collected);
      if (allCollected && global.Collision.rectsOverlap(p, this.goal)) {
        this.score += 250;
        if (this.levelIndex + 1 < this.levels.length) {
          this.loadLevel(this.levelIndex + 1);
        } else {
          this.state = "victory";
          this._syncHUD();
          this.ui.showOverlay({
            title: "YOU WIN!",
            subtitle: `All kiln chambers cleared! Final Score: ${this.score}`,
            primaryText: "Play Again",
            onPrimary: () => this.start(0),
            onExit: () => this.showMenu()
          });
        }
      }

      // Update particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) {
          this.particles.splice(i, 1);
        }
      }

      this.input.clearJustPressed();
    }

    _getRenderState() {
      return {
        player: this.player,
        platforms: this.platforms,
        hazards: this.hazards,
        coins: this.coins,
        goal: this.goal,
        particles: this.particles,
        allCoinsCollected: this.coins.every((c) => c.collected),
        elapsedTime: this.elapsedTime
      };
    }

    _loop(timestamp) {
      if (!this.lastFrameTime) this.lastFrameTime = timestamp;
      const dt = Math.min(0.05, (timestamp - this.lastFrameTime) / 1000);
      this.lastFrameTime = timestamp;

      this._update(dt);
      this.renderer.render(this._getRenderState());

      requestAnimationFrame(this._loop);
    }
  }

  global.Game = Game;
})(window);
