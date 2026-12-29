// Player controls & keyboard input handler
(function (global) {
  class InputHandler {
    constructor() {
      this.keys = new Set();
      this.justPressed = new Set();

      this._onKeyDown = (e) => {
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
          e.preventDefault();
        }
        if (!this.keys.has(e.code)) {
          this.justPressed.add(e.code);
        }
        this.keys.add(e.code);
      };

      this._onKeyUp = (e) => {
        this.keys.delete(e.code);
      };

      window.addEventListener("keydown", this._onKeyDown);
      window.addEventListener("keyup", this._onKeyUp);
    }

    isLeft() {
      return this.keys.has("ArrowLeft") || this.keys.has("KeyA");
    }

    isRight() {
      return this.keys.has("ArrowRight") || this.keys.has("KeyD");
    }

    isJumpPressed() {
      return (
        this.justPressed.has("Space") ||
        this.justPressed.has("ArrowUp") ||
        this.justPressed.has("KeyW")
      );
    }

    isPausePressed() {
      return this.justPressed.has("KeyP") || this.justPressed.has("Escape");
    }

    isNodeAPressed() {
      return this.justPressed.has("Digit1") || this.justPressed.has("KeyQ");
    }

    isNodeBPressed() {
      return this.justPressed.has("Digit2") || this.justPressed.has("KeyE");
    }

    isNodeCPressed() {
      return this.justPressed.has("Digit3") || this.justPressed.has("KeyR");
    }

    isNodeDPressed() {
      return this.justPressed.has("Digit4") || this.justPressed.has("KeyF");
    }

    clearJustPressed() {
      this.justPressed.clear();
    }
  }

  global.InputHandler = InputHandler;
})(window);
