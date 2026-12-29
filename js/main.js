(function () {
  "use strict";

  window.addEventListener("DOMContentLoaded", function () {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas || !window.GB) {
      return;
    }

    const input = new window.GB.InputManager();
    const game = new window.GB.Game(
      canvas,
      window.GB.CONFIG,
      input,
      window.GB.LEVELS
    );
    window.GB.game = game;
    game.start();
  });
})();
