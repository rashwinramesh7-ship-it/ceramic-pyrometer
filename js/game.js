// Core game logic, state machine, physics, and loop
(function (global) {
  class Game {
    constructor({ canvas, input, renderer, ui, levels }) {
      this.canvas = canvas;
      this.input = input;
      this.renderer = renderer;
      this.ui = ui;
      this.sound = new global.SoundFX(ui);
      this.levels = levels;
      this.wasOverheating = false;
      this.overheatBeepTimer = 0;
      this.tutorialStep = 0;
      this.regulatedZoneIndex = 0;

      this.gravity = 1500;
      this.moveSpeed = 280;
      this.groundAccel = 2200;
      this.groundDecel = 2000;
      this.airAccel = 1500;
      this.airDecel = 600;
      this.jumpForce = -560;
      this.coyoteTimeMax = 0.1;
      this.jumpBufferMax = 0.1;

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
      this.cores = [];
      this.cracks = [];
      this.stabilizer = null;
      this.goal = null;
      this.particles = [];

      // Two-node kiln glaze pyrometer assembly (Red, Blue, Yellow, Green)
      this.pyrometer = {
        colors: ["#ef4444", "#38bdf8", "#facc15", "#4ade80"],
        colorNames: ["RED", "BLUE", "YELLOW", "GREEN"],
        targetColor: 0,
        activeNodes: 2,
        nodeA: 1,
        nodeB: 2,
        nodeC: 3,
        nodeD: 0,
        nodeARect: { x: 610, y: 20, width: 54, height: 48 },
        nodeBRect: { x: 680, y: 20, width: 54, height: 48 },
        nodeCRect: { x: 750, y: 20, width: 54, height: 48 },
        nodeDRect: { x: 820, y: 20, width: 54, height: 48 }
      };

      // Kiln zone temperature regulation state
      this.zoneTemps = [
        { name: "Bisque Zone", base: 820, regulated: 900 },
        { name: "Glaze Zone", base: 960, regulated: 1050 },
        { name: "Sintering Zone", base: 1100, regulated: 1220 }
      ];
      this.currentZoneTemp = 820;
      this._loop = this._loop.bind(this);
      this._onCanvasClick = this._onCanvasClick.bind(this);
      this.canvas.addEventListener("click", this._onCanvasClick);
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
      this.cores = (lvl.cores || []).map((c) => ({ ...c, maxHealth: 100 }));
      this.cracks = (lvl.cracks || []).map((cr) => ({ ...cr, height: 6 }));
      this.stabilizer = lvl.stabilizer ? { ...lvl.stabilizer, activated: false } : null;
      this.goal = { ...lvl.goal };
      this.particles = [];

      // Set a target filament colour for this chamber (Level 1 starts with Node A already matched!)
      this.pyrometer.activeNodes = lvl.pyrometerNodes || 2;
      this.pyrometer.targetColor = index % this.pyrometer.colors.length;
      if (index === 0) {
        this.pyrometer.nodeA = 0;
        this.pyrometer.nodeB = 3;
      } else {
        this.pyrometer.nodeA = (this.pyrometer.targetColor + 1) % this.pyrometer.colors.length;
        this.pyrometer.nodeB = (this.pyrometer.targetColor + 2) % this.pyrometer.colors.length;
        this.pyrometer.nodeC = (this.pyrometer.targetColor + 3) % this.pyrometer.colors.length;
        this.pyrometer.nodeD = (this.pyrometer.targetColor + 1) % this.pyrometer.colors.length;
      }
      const zoneInfo = this.zoneTemps[index] || { base: 820 + index * 140 };
      this.currentZoneTemp = zoneInfo.base;
      this.tutorialStep = index === 0 ? 0 : -1;
      this.regulatedZoneIndex = 0;

      this.player = {
        x: lvl.spawn.x,
        y: lvl.spawn.y,
        width: 28,
        height: 36,
        vx: 0,
        vy: 0,
        onGround: false,
        facing: 1,
        coyoteTimer: 0,
        jumpBufferTimer: 0,
        walkCycle: 0
      };

      this._syncHUD();
    }

    _onCanvasClick(e) {
      if (this.state !== "playing") return;
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;

      const a = this.pyrometer.nodeARect;
      const b = this.pyrometer.nodeBRect;
      const c = this.pyrometer.nodeCRect;
      const d = this.pyrometer.nodeDRect;
      if (mx >= a.x && mx <= a.x + a.width && my >= a.y && my <= a.y + a.height) {
        this.cyclePyrometerNode(0);
      } else if (mx >= b.x && mx <= b.x + b.width && my >= b.y && my <= b.y + b.height) {
        this.cyclePyrometerNode(1);
      } else if (
        this.pyrometer.activeNodes >= 3 &&
        mx >= c.x && mx <= c.x + c.width && my >= c.y && my <= c.y + c.height
      ) {
        this.cyclePyrometerNode(2);
      } else if (
        this.pyrometer.activeNodes >= 4 &&
        mx >= d.x && mx <= d.x + d.width && my >= d.y && my <= d.y + d.height
      ) {
        this.cyclePyrometerNode(3);
      }
    }

    cyclePyrometerNode(nodeIndex) {
      if (this.tutorialStep === 1) {
        this.tutorialStep = 2;
      }
      const wasMatched = this.isFilamentMatched();
      const len = this.pyrometer.colors.length;
      if (nodeIndex === 0) {
        this.pyrometer.nodeA = (this.pyrometer.nodeA + 1) % len;
      } else if (nodeIndex === 1) {
        this.pyrometer.nodeB = (this.pyrometer.nodeB + 1) % len;
      } else if (nodeIndex === 2) {
        this.pyrometer.nodeC = (this.pyrometer.nodeC + 1) % len;
      } else {
        this.pyrometer.nodeD = (this.pyrometer.nodeD + 1) % len;
      }
      if (!wasMatched && this.isFilamentMatched()) {
        const a = this.pyrometer.nodeARect;
        const b = this.pyrometer.nodeBRect;
        this._spawnParticles(a.x + a.width / 2, a.y + a.height / 2, "#4ade80", 10);
        this._spawnParticles(b.x + b.width / 2, b.y + b.height / 2, "#4ade80", 10);
        this.sound.playMatch();

        // Advance sequential zone regulation if standing in the next expected zone
        const lvl = this.levels[this.levelIndex];
        if (lvl && lvl.zones && this.regulatedZoneIndex < lvl.zones.length && this.player) {
          const activeIdx = lvl.zones.findIndex((z) => this.player.x <= z.xMax);
          if (activeIdx === this.regulatedZoneIndex) {
            this.regulatedZoneIndex += 1;
            if (this.regulatedZoneIndex < lvl.zones.length) {
              // Scramble pyrometer for the next zone in the sequence
              this.pyrometer.targetColor = (this.pyrometer.targetColor + 1) % len;
              this.pyrometer.nodeA = (this.pyrometer.targetColor + 1) % len;
              this.pyrometer.nodeB = (this.pyrometer.targetColor + 2) % len;
              this.pyrometer.nodeC = (this.pyrometer.targetColor + 3) % len;
            }
          }
        }
      } else if (!this.isFilamentMatched()) {
        this.sound.playMismatch();
      }
      this._syncHUD();
    }

    isFilamentMatched() {
      let ok =
        this.pyrometer.nodeA === this.pyrometer.targetColor &&
        this.pyrometer.nodeB === this.pyrometer.targetColor;
      if (this.pyrometer.activeNodes >= 3) {
        ok = ok && this.pyrometer.nodeC === this.pyrometer.targetColor;
      }
      if (this.pyrometer.activeNodes >= 4) {
        ok = ok && this.pyrometer.nodeD === this.pyrometer.targetColor;
      }
      return ok;
    }

    _syncHUD() {
      const coinsCollected = this.coins.filter((c) => c.collected).length;
      const totalCoins = this.coins.length || 1;
      const progressPct = Math.round((coinsCollected / totalCoins) * 100);
      const lvl = this.levels[this.levelIndex];
      let zoneInfo = this.zoneTemps[this.levelIndex] || {
        name: `Zone ${this.levelIndex + 1}`,
        base: 820 + this.levelIndex * 140,
        regulated: 900 + this.levelIndex * 140
      };
      if (lvl && lvl.zones && this.player) {
        zoneInfo =
          lvl.zones.find((z) => this.player.x <= z.xMax) ||
          lvl.zones[lvl.zones.length - 1];
      }
      const matched = this.isFilamentMatched();
      const targetTemp = matched ? zoneInfo.regulated : zoneInfo.base;
      this.currentZoneTemp += (targetTemp - this.currentZoneTemp) * 0.08;

      const tempJitter = Math.sin(this.elapsedTime * 2) * (matched ? 2 : 8);
      const windVal = Math.round(Math.sin(this.elapsedTime * 0.8) * 12);
      const windText = windVal === 0 ? "Calm" : `${windVal > 0 ? "→" : "←"} ${Math.abs(windVal)} km/h`;

      this.ui.updateHUD({
        temperature: this.currentZoneTemp + tempJitter,
        lives: this.lives,
        maxLives: 3,
        zone: zoneInfo.name,
        filamentMatched: matched,
        windText,
        progressPct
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
      if (this.input.isNodeAPressed()) this.cyclePyrometerNode(0);
      if (this.input.isNodeBPressed()) this.cyclePyrometerNode(1);
      if (this.pyrometer.activeNodes >= 3 && this.input.isNodeCPressed()) this.cyclePyrometerNode(2);
      if (this.pyrometer.activeNodes >= 4 && this.input.isNodeDPressed()) this.cyclePyrometerNode(3);
      if (this.tutorialStep === 0 && (this.input.isLeft() || this.input.isRight() || this.input.isJumpPressed())) {
        this.tutorialStep = 1;
      }
      if (this.tutorialStep === 2 && this.isFilamentMatched()) {
        this.tutorialStep = 3;
      }
      if (this.input.isNodeBPressed()) this.cyclePyrometerNode(1);
      this._syncHUD();
      const p = this.player;

      // Smooth horizontal movement with acceleration & deceleration
      let moveDir = 0;
      if (this.input.isLeft()) moveDir -= 1;
      if (this.input.isRight()) moveDir += 1;

      if (moveDir !== 0) {
        p.facing = moveDir;
        const accel = p.onGround ? this.groundAccel : this.airAccel;
        p.vx += moveDir * accel * dt;
        if (Math.abs(p.vx) > this.moveSpeed) {
          p.vx = moveDir * this.moveSpeed;
        }
      } else {
        const decel = p.onGround ? this.groundDecel : this.airDecel;
        if (Math.abs(p.vx) <= decel * dt) {
          p.vx = 0;
        } else {
          p.vx -= Math.sign(p.vx) * decel * dt;
        }
      }

      // Coyote time & jump buffering
      if (p.onGround) {
        p.coyoteTimer = this.coyoteTimeMax;
      } else {
        p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
      }

      if (this.input.isJumpPressed()) {
        p.jumpBufferTimer = this.jumpBufferMax;
      } else {
        p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
      }

      if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
        p.vy = this.jumpForce;
        p.onGround = false;
        p.coyoteTimer = 0;
        p.jumpBufferTimer = 0;
        this._spawnParticles(p.x + p.width / 2, p.y + p.height, "#fb923c", 6);
      }

      if (p.onGround && Math.abs(p.vx) > 20) {
        p.walkCycle += dt * 14;
      } else {
        p.walkCycle = 0;
      }

      // Gravity
      p.vy += this.gravity * dt;
      if (p.vy > 900) p.vy = 900;

      // Strong wind gusts (Level 3)
      const windStrength = this.levels[this.levelIndex].windStrength || 0;
      const windForce = windStrength ? Math.sin(this.elapsedTime * 0.8) * windStrength : 0;

      // Move & resolve collisions
      p.x += (p.vx + windForce) * dt;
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

      // Goal portal check (requires all orbs, regulated kiln zones, and all fragile cores intact)
      const lvl = this.levels[this.levelIndex];
      const allZonesRegulated =
        !lvl.zones || this.regulatedZoneIndex >= lvl.zones.length || this.isFilamentMatched();
      const allCollected = this.coins.every((c) => c.collected);
      const allCoresIntact = this.cores.every((c) => c.health > 0);
      // Central kiln stabilizer activation (Level 3)
      if (
        this.stabilizer &&
        !this.stabilizer.activated &&
        allZonesRegulated &&
        allCoresIntact &&
        global.Collision.rectsOverlap(p, this.stabilizer)
      ) {
        this.stabilizer.activated = true;
        this.sound.playMatch();
        this._spawnParticles(
          this.stabilizer.x + this.stabilizer.width / 2,
          this.stabilizer.y + this.stabilizer.height / 2,
          "#38bdf8",
          18
        );
      }

      const stabilizerReady = !this.stabilizer || this.stabilizer.activated;
      const portalUnlocked = allCollected && allZonesRegulated && allCoresIntact && stabilizerReady;
      if (portalUnlocked && global.Collision.rectsOverlap(p, this.goal)) {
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

      // Update fragile ceramic cores: melt if temperature exceeds safe limit
      const safeLimit = 950;
      const isOverheating = this.currentZoneTemp > safeLimit;

      if (isOverheating && !this.wasOverheating) {
        this.sound.playOverheat();
      } else if (!isOverheating && this.wasOverheating) {
        this.sound.playSafeTemp();
      }
      this.wasOverheating = isOverheating;

      if (isOverheating) {
        this.overheatBeepTimer += dt;
        if (this.overheatBeepTimer >= 1.5) {
          this.overheatBeepTimer = 0;
          this.sound.playOverheat();
        }
      } else {
        this.overheatBeepTimer = 0;
      }

      if (isOverheating && this.cores.length > 0) {
        const excess = this.currentZoneTemp - safeLimit;
        const meltRate = 2 + excess * 0.04;
        for (const core of this.cores) {
          if (core.health > 0) {
            const prevHealth = core.health;
            core.health = Math.max(0, core.health - meltRate * dt);
            if (Math.random() < 0.12) {
              this._spawnParticles(core.x + core.width / 2, core.y, "#ef4444", 1);
            }
            if (prevHealth > 30 && core.health <= 30) {
              this.sound.playCoreDamaged();
            }
            if (core.health <= 0) {
              this._handlePlayerDeath();
              this.input.clearJustPressed();
              return;
            }
          }
        }
      }
      // Update moving thermal cracks: spread over time and damage player or cores
      for (const crack of this.cracks) {
        if (crack.width < crack.maxWidth) {
          crack.width = Math.min(crack.maxWidth, crack.width + crack.speed * dt);
        }
        if (global.Collision.rectsOverlap(p, crack)) {
          this._handlePlayerDeath();
          this.input.clearJustPressed();
          return;
        }
        for (const core of this.cores) {
          if (core.health > 0 && global.Collision.rectsOverlap(core, crack)) {
            core.health = Math.max(0, core.health - 12 * dt);
            if (core.health <= 0) {
              this._handlePlayerDeath();
              this.input.clearJustPressed();
              return;
            }
          }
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
        cores: this.cores,
        cracks: this.cracks,
        stabilizer: this.stabilizer,
        goal: this.goal,
        particles: this.particles,
        pyrometer: this.pyrometer,
        tutorialStep: this.tutorialStep,
        zoneProgress: this.levels[this.levelIndex].zones
          ? `${this.regulatedZoneIndex}/${this.levels[this.levelIndex].zones.length}`
          : null,
        isOverheating: this.currentZoneTemp > 950,
        allCoinsCollected: this.coins.every((c) => c.collected) && this.isFilamentMatched(),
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
