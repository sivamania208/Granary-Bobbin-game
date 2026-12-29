(function () {
  "use strict";

  const GB = window.GB || (window.GB = {});

  class Game {
    constructor(canvas, config, input, levels) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.config = config;
      this.input = input;
      this.levels = levels;

      this.state = "title";
      this.elapsed = 0;
      this.lastTime = 0;
      this.rafId = null;

      this.motes = [];
      for (let i = 0; i < this.config.DUST_COUNT; i += 1) {
        this.motes.push(
          new GB.DustMote(this.config.CANVAS_WIDTH, this.config.CANVAS_HEIGHT)
        );
      }

      this.tick = this.loop.bind(this);
    }

    start() {
      this.input.attach();
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }

    stop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.input.detach();
    }

    loop(now) {
      const rawDt = (now - this.lastTime) / 1000;
      const dt = Math.min(rawDt, 0.05);
      this.lastTime = now;

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(this.tick);
    }

    update(dt) {
      this.elapsed += dt;
      for (let i = 0; i < this.motes.length; i += 1) {
        this.motes[i].update(dt);
      }
    }

    render() {
      const ctx = this.ctx;
      const w = this.config.CANVAS_WIDTH;
      const h = this.config.CANVAS_HEIGHT;
      const c = this.config.COLORS;

      ctx.clearRect(0, 0, w, h);

      // Background warm granary gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, c.skyTop);
      bg.addColorStop(0.55, c.skyMid);
      bg.addColorStop(1, c.skyBottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle sunbeam glow from top center
      const glow = ctx.createRadialGradient(w * 0.5, 90, 20, w * 0.5, 160, 420);
      glow.addColorStop(0, "rgba(248, 220, 148, 0.28)");
      glow.addColorStop(1, "rgba(248, 220, 148, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Decorative wooden barn beams
      this.drawBeams(ctx, w, h, c);

      // Floating grain dust motes
      for (let i = 0; i < this.motes.length; i += 1) {
        this.motes[i].draw(ctx, c.wheatBright);
      }

      // Title screen emblem and text
      if (this.state === "title") {
        this.drawTitleScreen(ctx, w, h, c);
      }
    }

    drawBeams(ctx, w, h, c) {
      ctx.fillStyle = c.woodDark;
      ctx.fillRect(0, 0, 34, h);
      ctx.fillRect(w - 34, 0, 34, h);
      ctx.fillRect(0, h - 78, w, 78);

      ctx.fillStyle = c.woodLight;
      ctx.fillRect(0, h - 82, w, 8);
      ctx.fillRect(34, 0, 6, h - 82);
      ctx.fillRect(w - 40, 0, 6, h - 82);

      // Floor plank lines
      ctx.strokeStyle = "rgba(28, 16, 8, 0.55)";
      ctx.lineWidth = 2;
      for (let x = 96; x < w; x += 96) {
        ctx.beginPath();
        ctx.moveTo(x, h - 74);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
    }

    drawBobbinEmblem(ctx, cx, cy, c) {
      const floatY = Math.sin(this.elapsed * 2) * 4;
      const y = cy + floatY;

      ctx.save();
      ctx.translate(cx, y);

      // Shadow
      ctx.fillStyle = c.shadow;
      ctx.beginPath();
      ctx.ellipse(0, 56 - floatY * 0.5, 44, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Thread coil
      ctx.fillStyle = c.threadRed;
      ctx.fillRect(-26, -24, 52, 48);

      // Wrapped thread lines
      ctx.strokeStyle = "#e3725d";
      ctx.lineWidth = 2;
      for (let ty = -18; ty <= 18; ty += 6) {
        ctx.beginPath();
        ctx.moveTo(-25, ty);
        ctx.lineTo(25, ty);
        ctx.stroke();
      }

      // Top & bottom wooden flanges
      ctx.fillStyle = c.wheatGold;
      ctx.fillRect(-38, -32, 76, 10);
      ctx.fillRect(-38, 22, 76, 10);

      ctx.strokeStyle = c.woodDark;
      ctx.lineWidth = 2;
      ctx.strokeRect(-38, -32, 76, 10);
      ctx.strokeRect(-38, 22, 76, 10);

      // Trailing thread curl
      ctx.strokeStyle = c.wheatBright;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(26, 8);
      ctx.bezierCurveTo(60, 12, 68, -26, 98, -10);
      ctx.stroke();

      ctx.restore();
    }

    drawTitleScreen(ctx, w, h, c) {
      // Emblem
      this.drawBobbinEmblem(ctx, w * 0.5, 195, c);

      // Main title
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.font = "bold 64px Georgia, serif";
      ctx.fillStyle = c.shadow;
      ctx.fillText(this.config.TITLE, w * 0.5 + 3, 324);

      ctx.fillStyle = c.wheatBright;
      ctx.fillText(this.config.TITLE, w * 0.5, 320);

      // Decorative divider
      ctx.strokeStyle = c.wheatGold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - 190, 366);
      ctx.lineTo(w * 0.5 + 190, 366);
      ctx.stroke();

      // Subtitle
      ctx.font = "italic 24px Georgia, serif";
      ctx.fillStyle = c.cream;
      ctx.fillText(this.config.SUBTITLE, w * 0.5, 405);

      // Subtle footer info (title phase only)
      ctx.font = "16px Georgia, serif";
      ctx.fillStyle = "rgba(251, 240, 217, 0.78)";
      ctx.fillText(
        "Title Screen  •  " + this.levels.length + " Levels Planned",
        w * 0.5,
        h - 40
      );

      ctx.restore();
    }
  }

  GB.Game = Game;
})();
