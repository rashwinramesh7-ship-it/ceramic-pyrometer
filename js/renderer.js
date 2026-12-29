// HTML5 Canvas 2D rendering module — Pottery Kiln Chamber
(function (global) {
  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.width = canvas.width;
      this.height = canvas.height;

      // Pre-generate ambient floating embers for the kiln chamber
      this.embers = Array.from({ length: 36 }, (_, i) => ({
        x: (i * 97) % this.width,
        y: (i * 53) % this.height,
        speedY: 18 + (i % 5) * 8,
        drift: 0.6 + (i % 4) * 0.35,
        size: 1.5 + (i % 3) * 1.1,
        phase: i * 0.7
      }));

      // Decorative pottery pieces resting on background shelves
      this.potteryShelves = [
        {
          x: 70,
          y: 165,
          width: 130,
          pots: [
            { offset: 18, w: 22, h: 28, color: "#c26d4a", type: "vase" },
            { offset: 56, w: 26, h: 18, color: "#d99b66", type: "bowl" },
            { offset: 94, w: 20, h: 32, color: "#9e4f34", type: "jug" }
          ]
        },
        {
          x: 690,
          y: 315,
          width: 140,
          pots: [
            { offset: 20, w: 24, h: 30, color: "#b85d3b", type: "vase" },
            { offset: 62, w: 28, h: 20, color: "#e0a96d", type: "bowl" },
            { offset: 102, w: 18, h: 26, color: "#8c432b", type: "jug" }
          ]
        }
      ];
    }

    clear(time = 0) {
      const ctx = this.ctx;

      // Deep warm kiln chamber backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, this.height);
      bgGrad.addColorStop(0, "#140b08");
      bgGrad.addColorStop(0.55, "#21110c");
      bgGrad.addColorStop(1, "#2d140c");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);

      this._drawCeramicWalls(ctx);
      this._drawFurnaceLights(ctx, time);
      this._drawPotteryShelves(ctx);
    }

    _drawCeramicWalls(ctx) {
      // Refractory ceramic brick pattern
      const brickW = 60;
      const brickH = 30;
      ctx.strokeStyle = "rgba(92, 52, 34, 0.35)";
      ctx.lineWidth = 1;

      for (let row = 0; row * brickH < this.height; row++) {
        const y = row * brickH;
        const offset = (row % 2) * (brickW / 2);
        for (let x = -offset; x < this.width; x += brickW) {
          ctx.fillStyle =
            (row + Math.floor(x / brickW)) % 3 === 0
              ? "rgba(68, 36, 24, 0.25)"
              : "rgba(48, 25, 16, 0.2)";
          ctx.fillRect(x + 1, y + 1, brickW - 2, brickH - 2);
          ctx.strokeRect(x, y, brickW, brickH);
        }
      }

      // Arched kiln ceiling frame
      ctx.save();
      ctx.strokeStyle = "#4a281a";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(0, 90);
      ctx.quadraticCurveTo(this.width / 2, -35, this.width, 90);
      ctx.stroke();
      ctx.restore();
    }

    _drawFurnaceLights(ctx, time) {
      const vents = [
        { x: 160, y: 420, r: 120 },
        { x: 450, y: 450, r: 150 },
        { x: 740, y: 420, r: 120 }
      ];

      for (let i = 0; i < vents.length; i++) {
        const v = vents[i];
        const flicker = 0.85 + Math.sin(time * 6 + i * 2.1) * 0.15;
        const radius = v.r * flicker;

        const grad = ctx.createRadialGradient(v.x, v.y, 8, v.x, v.y, radius);
        grad.addColorStop(0, "rgba(255, 180, 70, 0.38)");
        grad.addColorStop(0.45, "rgba(234, 88, 12, 0.18)");
        grad.addColorStop(1, "rgba(234, 88, 12, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(v.x, v.y, radius, 0, Math.PI * 2);
        ctx.fill();

        // Furnace grate vent
        ctx.fillStyle = "#1a0d08";
        ctx.fillRect(v.x - 22, v.y - 10, 44, 20);
        ctx.fillStyle = `rgba(251, 146, 60, ${0.65 * flicker})`;
        for (let g = -14; g <= 14; g += 7) {
          ctx.fillRect(v.x + g - 1, v.y - 7, 3, 14);
        }
      }
    }

    _drawPotteryShelves(ctx) {
      for (const shelf of this.potteryShelves) {
        // Shelf plank
        ctx.fillStyle = "#3d2216";
        ctx.fillRect(shelf.x, shelf.y, shelf.width, 8);
        ctx.fillStyle = "#6b3e29";
        ctx.fillRect(shelf.x, shelf.y, shelf.width, 2);

        // Pottery pieces
        for (const pot of shelf.pots) {
          const px = shelf.x + pot.offset;
          const py = shelf.y - pot.h;
          ctx.fillStyle = pot.color;

          if (pot.type === "bowl") {
            ctx.beginPath();
            ctx.arc(px + pot.w / 2, shelf.y - pot.h + 4, pot.w / 2, 0, Math.PI);
            ctx.fill();
          } else {
            // Vase or jug silhouette
            ctx.beginPath();
            ctx.roundRect(px + 2, py + 6, pot.w - 4, pot.h - 6, 6);
            ctx.fill();
            // Neck
            ctx.fillRect(px + pot.w * 0.28, py, pot.w * 0.44, 8);
          }

          // Subtle ceramic glaze highlight
          ctx.fillStyle = "rgba(255, 237, 213, 0.22)";
          ctx.fillRect(px + 5, py + 8, 3, Math.max(4, pot.h - 14));
        }
      }
    }

    _drawEmbers(ctx, time) {
      for (const e of this.embers) {
        const y = ((e.y - time * e.speedY) % this.height + this.height) % this.height;
        const x = e.x + Math.sin(time * e.drift + e.phase) * 14;
        const alpha = 0.45 + 0.45 * Math.sin(time * 4 + e.phase);

        ctx.save();
        ctx.globalAlpha = Math.max(0.15, alpha);
        ctx.fillStyle = "#fb923c";
        ctx.shadowColor = "#f97316";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(x, y, e.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawAtmosphericVignette(ctx) {
      const vig = ctx.createRadialGradient(
        this.width / 2,
        this.height / 2,
        this.width * 0.28,
        this.width / 2,
        this.height / 2,
        this.width * 0.72
      );
      vig.addColorStop(0, "rgba(0, 0, 0, 0)");
      vig.addColorStop(1, "rgba(10, 4, 2, 0.55)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    drawPlatforms(platforms) {
      const ctx = this.ctx;
      for (const plat of platforms) {
        // Kiln shelf / ceramic slab
        ctx.fillStyle = "#3b2318";
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

        // Warm glazed top edge
        ctx.fillStyle = "#ea580c";
        ctx.fillRect(plat.x, plat.y, plat.width, 4);

        ctx.strokeStyle = "rgba(251, 146, 60, 0.25)";
        ctx.lineWidth = 1;
        ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);
      }
    }

    drawCracks(cracks, time) {
      if (!cracks) return;
      const ctx = this.ctx;
      for (const crack of cracks) {
        const pulse = 0.7 + Math.sin(time * 8) * 0.3;
        ctx.save();
        ctx.strokeStyle = `rgba(249, 115, 22, ${pulse})`;
        ctx.shadowColor = "#ef4444";
        ctx.shadowBlur = 10;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(crack.x, crack.y + 3);
        const segments = Math.max(2, Math.floor(crack.width / 16));
        const segW = crack.width / segments;
        for (let i = 1; i <= segments; i++) {
          const offset = i % 2 === 0 ? 1 : 5;
          ctx.lineTo(crack.x + i * segW, crack.y + offset);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    drawHazards(hazards) {
      const ctx = this.ctx;
      ctx.fillStyle = "#ef4444";
      for (const haz of hazards) {
        const spikeWidth = 16;
        const count = Math.max(1, Math.floor(haz.width / spikeWidth));
        const actualW = haz.width / count;

        for (let i = 0; i < count; i++) {
          const sx = haz.x + i * actualW;
          ctx.beginPath();
          ctx.moveTo(sx, haz.y + haz.height);
          ctx.lineTo(sx + actualW / 2, haz.y);
          ctx.lineTo(sx + actualW, haz.y + haz.height);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    drawCoins(coins, time) {
      const ctx = this.ctx;
      for (const coin of coins) {
        if (coin.collected) continue;
        const bob = Math.sin(time * 4 + coin.x * 0.05) * 3;
        const cy = coin.y + bob;

        ctx.save();
        ctx.beginPath();
        ctx.arc(coin.x, cy, coin.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#facc15";
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 12;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(coin.x - 2, cy - 2, coin.radius * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = "#fef08a";
        ctx.fill();
        ctx.restore();
      }
    }

    drawCores(cores) {
      if (!cores) return;
      const ctx = this.ctx;
      for (const core of cores) {
        const ratio = Math.max(0, core.health / core.maxHealth);
        const meltHeight = Math.max(6, core.height * ratio);
        const meltY = core.y + (core.height - meltHeight);

        ctx.save();
        // Ceramic core body (shifts from cool cyan-ceramic to molten red-orange)
        ctx.fillStyle = ratio > 0.5 ? "#e2e8f0" : ratio > 0.25 ? "#fb923c" : "#ef4444";
        ctx.shadowColor = ratio > 0.5 ? "#38bdf8" : "#ef4444";
        ctx.shadowBlur = 8;
        ctx.fillRect(core.x, meltY, core.width, meltHeight);

        // Mini health bar above core
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#1c120e";
        ctx.fillRect(core.x - 2, core.y - 10, core.width + 4, 5);
        ctx.fillStyle = ratio > 0.5 ? "#4ade80" : ratio > 0.25 ? "#facc15" : "#ef4444";
        ctx.fillRect(core.x - 1, core.y - 9, (core.width + 2) * ratio, 3);
        ctx.restore();
      }
    }

    drawStabilizer(stabilizer, time) {
      if (!stabilizer) return;
      const ctx = this.ctx;
      ctx.save();
      ctx.fillStyle = stabilizer.activated ? "#38bdf8" : "#475569";
      ctx.shadowColor = stabilizer.activated ? "#38bdf8" : "#fb923c";
      ctx.shadowBlur = stabilizer.activated ? 18 : 8 + Math.sin(time * 5) * 3;
      ctx.fillRect(stabilizer.x, stabilizer.y, stabilizer.width, stabilizer.height);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(stabilizer.x + 8, stabilizer.y + 8, stabilizer.width - 16, stabilizer.height - 16);
      ctx.restore();
    }

    drawGoal(goal, unlocked, time) {
      const ctx = this.ctx;
      ctx.save();
      const pulse = Math.sin(time * 5) * 4;
      ctx.fillStyle = unlocked ? "#22c55e" : "#57534e";
      ctx.shadowColor = unlocked ? "#22c55e" : "transparent";
      ctx.shadowBlur = unlocked ? 16 + pulse : 0;

      ctx.fillRect(goal.x, goal.y, goal.width, goal.height);

      ctx.fillStyle = unlocked ? "#bbf7d0" : "#a8a29e";
      ctx.fillRect(goal.x + 8, goal.y + 8, goal.width - 16, goal.height - 16);
      ctx.restore();
    }

    drawPlayer(player) {
      const ctx = this.ctx;
      const cx = player.x + player.width / 2;
      const legSwing = player.onGround ? Math.sin(player.walkCycle) * 4 : 3;

      ctx.save();

      // Boots / legs
      ctx.fillStyle = "#451a03";
      ctx.fillRect(player.x + 5, player.y + player.height - 8 + (legSwing > 0 ? -2 : 0), 7, 8);
      ctx.fillRect(player.x + player.width - 12, player.y + player.height - 8 + (legSwing < 0 ? -2 : 0), 7, 8);

      // Explorer coat / body
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(player.x + 3, player.y + 13, player.width - 6, player.height - 20);

      // Satchel strap
      ctx.fillStyle = "#92400e";
      ctx.fillRect(player.x + 5, player.y + 15, player.width - 10, 4);

      // Head
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(player.x + 5, player.y + 4, player.width - 10, 11);

      // Explorer helmet / brim
      ctx.fillStyle = "#d97706";
      ctx.fillRect(player.x + 2, player.y + 2, player.width - 4, 5);
      ctx.fillStyle = "#b45309";
      ctx.fillRect(player.x + 5, player.y - 2, player.width - 10, 5);

      // Headlamp glow
      const lampX = player.facing >= 0 ? player.x + player.width - 4 : player.x + 4;
      ctx.fillStyle = "#fef08a";
      ctx.shadowColor = "#facc15";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(lampX, player.y + 3, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#0f172a";
      const eyeX = player.facing >= 0 ? player.x + 15 : player.x + 7;
      ctx.fillRect(eyeX, player.y + 8, 3, 4);

      ctx.restore();
    }

    drawParticles(particles) {
      const ctx = this.ctx;
      for (const p of particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        ctx.restore();
      }
    }

    drawPyrometer(pyrometer) {
      if (!pyrometer) return;
      const ctx = this.ctx;
      const matched =
        pyrometer.nodeA === pyrometer.targetColor &&
        pyrometer.nodeB === pyrometer.targetColor &&
        (pyrometer.activeNodes < 3 || pyrometer.nodeC === pyrometer.targetColor) &&
        (pyrometer.activeNodes < 4 || pyrometer.nodeD === pyrometer.targetColor);
      const a = pyrometer.nodeARect;
      const b = pyrometer.nodeBRect;
      const c = pyrometer.nodeCRect;
      const d = pyrometer.nodeDRect;
      const targetHex = pyrometer.colors[pyrometer.targetColor];
      const targetName = pyrometer.colorNames[pyrometer.targetColor];

      ctx.save();
      // Target filament indicator badge
      ctx.fillStyle = "#1c120e";
      ctx.strokeStyle = matched ? "#4ade80" : "#5c3422";
      ctx.lineWidth = 2;
      ctx.fillRect(580, 20, 118, 48);
      ctx.strokeRect(580, 20, 118, 48);

      ctx.fillStyle = "#d6c5b8";
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("TARGET", 639, 34);

      ctx.fillStyle = targetHex;
      ctx.shadowColor = targetHex;
      ctx.shadowBlur = 10;
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(targetName, 639, 54);
      ctx.shadowBlur = 0;

      // Connecting conduit between Node A and Node B
      ctx.strokeStyle = matched ? "#4ade80" : "#78350f";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(a.x + a.width, a.y + a.height / 2);
      ctx.lineTo(b.x, b.y + b.height / 2);
      ctx.stroke();

      const nodes = [
        { rect: a, color: pyrometer.colors[pyrometer.nodeA], label: "1/Q" },
        { rect: b, color: pyrometer.colors[pyrometer.nodeB], label: "2/E" }
      ];
      if (pyrometer.activeNodes >= 3) {
        nodes.push({ rect: c, color: pyrometer.colors[pyrometer.nodeC], label: "3/R" });
      }
      if (pyrometer.activeNodes >= 4) {
        nodes.push({ rect: d, color: pyrometer.colors[pyrometer.nodeD], label: "4/F" });
      }

      for (const n of nodes) {
        const r = n.rect;
        // Ceramic housing
        ctx.fillStyle = "#1c120e";
        ctx.strokeStyle = matched ? "#4ade80" : "#5c3422";
        ctx.lineWidth = 2;
        ctx.fillRect(r.x, r.y, r.width, r.height);
        ctx.strokeRect(r.x, r.y, r.width, r.height);

        // Glowing colored filament inside quartz tube
        ctx.fillStyle = n.color;
        ctx.shadowColor = n.color;
        ctx.shadowBlur = 12;
        ctx.fillRect(r.x + 12, r.y + 14, r.width - 24, 10);

        // Keybind label
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#d6c5b8";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(n.label, r.x + r.width / 2, r.y + r.height - 6);
      }
      ctx.restore();
    }

    drawTutorial(step) {
      if (step === undefined || step < 0) return;
      const messages = [
        "Step 1/4: Move with A/D or ←/→ and Jump with W/↑/Space.",
        "Step 2/4: Select filaments! Press 1/Q (Node A) or 2/E (Node B), or click the nodes.",
        "Step 3/4: Match both nodes to the TARGET colour to regulate kiln temperature!",
        "Step 4/4: Temperature regulated! Collect all orbs and reach the green portal."
      ];
      const text = messages[step];
      if (!text) return;

      const ctx = this.ctx;
      ctx.save();
      ctx.fillStyle = "rgba(20, 12, 8, 0.85)";
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 1.5;
      ctx.fillRect(16, 18, 540, 34);
      ctx.strokeRect(16, 18, 540, 34);

      ctx.fillStyle = "#fed7aa";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 28, 35);
      ctx.restore();
    }

    render(state) {
      this.clear(state.elapsedTime);
      this.drawPlatforms(state.platforms);
      this.drawCracks(state.cracks, state.elapsedTime);
      this.drawHazards(state.hazards);
      this.drawGoal(state.goal, state.allCoinsCollected, state.elapsedTime);
      this.drawStabilizer(state.stabilizer, state.elapsedTime);
      this.drawCores(state.cores);
      this.drawCoins(state.coins, state.elapsedTime);
      this.drawPlayer(state.player);
      this.drawParticles(state.particles);
      this.drawPyrometer(state.pyrometer);
      this.drawTutorial(state.tutorialStep);
      if (state.zoneProgress && state.tutorialStep < 0) {
        this.ctx.save();
        this.ctx.fillStyle = "rgba(20, 12, 8, 0.85)";
        this.ctx.strokeStyle = "#fb923c";
        this.ctx.lineWidth = 1.5;
        this.ctx.fillRect(16, 18, 210, 30);
        this.ctx.strokeRect(16, 18, 210, 30);
        this.ctx.fillStyle = "#fed7aa";
        this.ctx.font = "bold 12px sans-serif";
        this.ctx.textAlign = "left";
        this.ctx.textBaseline = "middle";
        this.ctx.fillText(`Zones Regulated: ${state.zoneProgress}`, 28, 33);
        this.ctx.restore();
      }
      this._drawEmbers(this.ctx, state.elapsedTime);
      this._drawAtmosphericVignette(this.ctx);

      if (state.isOverheating) {
        const pulse = 0.15 + Math.abs(Math.sin(state.elapsedTime * 5)) * 0.2;
        this.ctx.save();
        this.ctx.strokeStyle = `rgba(239, 68, 68, ${pulse + 0.4})`;
        this.ctx.lineWidth = 8;
        this.ctx.strokeRect(4, 4, this.width - 8, this.height - 8);
        this.ctx.restore();
      }
    }
  }

  global.Renderer = Renderer;
})(window);
