// AABB collision detection and resolution helpers
(function (global) {
  const Collision = {
    rectsOverlap(a, b) {
      return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
      );
    },

    circleRectOverlap(circle, rect) {
      const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
      const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
      const dx = circle.x - closestX;
      const dy = circle.y - closestY;
      return dx * dx + dy * dy < circle.radius * circle.radius;
    },

    resolveHorizontal(entity, platforms) {
      for (const plat of platforms) {
        if (this.rectsOverlap(entity, plat)) {
          if (entity.vx > 0) {
            entity.x = plat.x - entity.width;
            entity.vx = 0;
          } else if (entity.vx < 0) {
            entity.x = plat.x + plat.width;
            entity.vx = 0;
          }
        }
      }
    },

    resolveVertical(entity, platforms) {
      entity.onGround = false;
      for (const plat of platforms) {
        if (this.rectsOverlap(entity, plat)) {
          if (entity.vy > 0) {
            entity.y = plat.y - entity.height;
            entity.vy = 0;
            entity.onGround = true;
          } else if (entity.vy < 0) {
            entity.y = plat.y + plat.height;
            entity.vy = 0;
          }
        }
      }
    }
  };

  global.Collision = Collision;
})(window);
