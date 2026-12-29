(function () {
  "use strict";

  const GB = window.GB || (window.GB = {});

  class DustMote {
    constructor(width, height) {
      this.width = width;
      this.height = height;
      this.reset(true);
    }

    reset(randomY) {
      this.x = Math.random() * this.width;
      this.y = randomY ? Math.random() * this.height : this.height + 8;
      this.radius = 1.2 + Math.random() * 2.4;
      this.speedY = 8 + Math.random() * 18;
      this.driftPhase = Math.random() * Math.PI * 2;
      this.driftSpeed = 0.6 + Math.random() * 1.1;
      this.alpha = 0.2 + Math.random() * 0.45;
    }

    update(dt) {
      this.y -= this.speedY * dt;
      this.driftPhase += this.driftSpeed * dt;
      this.x += Math.sin(this.driftPhase) * 10 * dt;

      if (this.y < -10) {
        this.reset(false);
      }
      if (this.x < -10) {
        this.x = this.width + 8;
      } else if (this.x > this.width + 10) {
        this.x = -8;
      }
    }

    draw(ctx, color) {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  GB.DustMote = DustMote;
})();
