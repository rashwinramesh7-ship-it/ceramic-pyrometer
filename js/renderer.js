// HTML5 Canvas 2D rendering module
(function (global) {
  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.width = canvas.width;
      this.height = canvas.height;
    }

    clear() {
      const ctx = this.ctx;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, this.width, this.height);

      // Subtle background grid
      ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
      ctx.lineWidth = 1;
      const gridSize = 45;
      for (let x = 0; x <= this.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
        ctx.stroke();
      }
      for (let y = 0; y <= this.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
        ctx.stroke();
      }
    }

    drawPlatforms(platforms) {
      const ctx = this.ctx;
      for (const plat of platforms) {
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(plat.x, plat.y, plat.width, 4);
      }
    }

    drawHazards(hazards) {
      const ctx = this.ctx;
      ctx.fillStyle = "#f43f5e";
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
        ctx.shadowColor = "#facc15";
        ctx.shadowBlur = 10;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(coin.x - 2, cy - 2, coin.radius * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = "#fef08a";
        ctx.fill();
        ctx.restore();
      }
    }

    drawGoal(goal, unlocked, time) {
      const ctx = this.ctx;
      ctx.save();
      const pulse = Math.sin(time * 5) * 4;
      ctx.fillStyle = unlocked ? "#22c55e" : "#475569";
      ctx.shadowColor = unlocked ? "#22c55e" : "transparent";
      ctx.shadowBlur = unlocked ? 16 + pulse : 0;

      ctx.fillRect(goal.x, goal.y, goal.width, goal.height);

      ctx.fillStyle = unlocked ? "#bbf7d0" : "#94a3b8";
      ctx.fillRect(goal.x + 8, goal.y + 8, goal.width - 16, goal.height - 16);
      ctx.restore();
    }

    drawPlayer(player) {
      const ctx = this.ctx;
      ctx.save();
      ctx.fillStyle = "#38bdf8";
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 10;
      ctx.fillRect(player.x, player.y, player.width, player.height);

      // Eyes
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#0f172a";
      const eyeOffsetX = player.facing >= 0 ? 16 : 6;
      ctx.fillRect(player.x + eyeOffsetX, player.y + 8, 4, 6);
      ctx.fillRect(player.x + eyeOffsetX + 6, player.y + 8, 4, 6);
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

    render(state) {
      this.clear();
      this.drawPlatforms(state.platforms);
      this.drawHazards(state.hazards);
      this.drawGoal(state.goal, state.allCoinsCollected, state.elapsedTime);
      this.drawCoins(state.coins, state.elapsedTime);
      this.drawPlayer(state.player);
      this.drawParticles(state.particles);
    }
  }

  global.Renderer = Renderer;
})(window);
