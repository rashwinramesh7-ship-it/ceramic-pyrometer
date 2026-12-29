// Entry point: wire up modules and start the game
window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const input = new window.InputHandler();
  const renderer = new window.Renderer(canvas);
  const ui = new window.UIManager();

  const game = new window.Game({
    canvas,
    input,
    renderer,
    ui,
    levels: window.LEVELS
  });

  game.init();
});
