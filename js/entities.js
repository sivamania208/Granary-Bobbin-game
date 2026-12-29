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

  class Bobbin {
    constructor(x, y, radius, threadColor, order) {
      this.x = x;
      this.y = y;
      this.radius = radius || 14;
      this.threadColor = threadColor || "#c94c38";
      this.order = order || 1;
      this.wound = false;
      this.spinAngle = 0;
      this.spinSpeed = 0;
    }

    triggerSpin() {
      this.spinSpeed = 14;
    }

    update(dt) {
      if (this.wound) {
        this.spinAngle += this.spinSpeed * dt;
        // Ease down to a gentle continuous spin once wound
        this.spinSpeed = Math.max(2.6, this.spinSpeed * Math.pow(0.25, dt));
      }
    }

    draw(ctx, c, isNext) {
      const r = this.radius;
      ctx.save();
      ctx.translate(this.x, this.y);

      // Highlight halo for the next bobbin in order
      if (isNext && !this.wound) {
        ctx.strokeStyle = c.wheatBright;
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Soft drop shadow
      ctx.fillStyle = "rgba(18, 10, 4, 0.42)";
      ctx.beginPath();
      ctx.ellipse(0, r * 0.78, r * 0.9, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();

      // Thread coil
      ctx.fillStyle = this.wound ? c.wheatGold : this.threadColor;
      ctx.fillRect(-r * 0.62, -r * 0.56, r * 1.24, r * 1.12);

      // Animated thread winding lines showing bobbin spin
      ctx.strokeStyle = this.wound ? c.cream : "rgba(255, 240, 215, 0.45)";
      ctx.lineWidth = 1.4;
      const spinOffset = this.wound ? ((this.spinAngle * 2.5) % (r * 0.2)) : 0;
      for (let i = -2; i <= 2; i += 1) {
        const ly = i * (r * 0.2) + spinOffset * 0.45;
        ctx.beginPath();
        ctx.moveTo(-r * 0.6, ly);
        ctx.lineTo(r * 0.6, ly);
        ctx.stroke();
      }

      // Top and bottom flanges
      ctx.fillStyle = this.wound ? c.wheatBright : c.wheatGold;
      ctx.strokeStyle = c.woodDark;
      ctx.lineWidth = 1.5;

      ctx.fillRect(-r * 0.88, -r * 0.76, r * 1.76, r * 0.28);
      ctx.strokeRect(-r * 0.88, -r * 0.76, r * 1.76, r * 0.28);

      ctx.fillRect(-r * 0.88, r * 0.48, r * 1.76, r * 0.28);
      ctx.strokeRect(-r * 0.88, r * 0.48, r * 1.76, r * 0.28);

      // Order badge above the bobbin (or checkmark when wound)
      ctx.fillStyle = this.wound ? "#3f7a54" : isNext ? c.wheatBright : c.woodDark;
      ctx.strokeStyle = this.wound ? c.cream : c.wheatGold;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -r - 12, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = "bold 11px Georgia, serif";
      ctx.fillStyle = this.wound ? c.cream : isNext ? c.woodDark : c.cream;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.wound ? "✓" : String(this.order), 0, -r - 11.5);

      ctx.restore();
    }
  }

  class ThreadSpool {
    constructor(x, y, width, height, threadColor) {
      this.x = x;
      this.y = y;
      this.width = width || 46;
      this.height = height || 54;
      this.threadColor = threadColor || "#d96b38";
      this.used = false;
    }

    draw(ctx, c) {
      const hw = this.width * 0.5;
      const hh = this.height * 0.5;

      ctx.save();
      ctx.translate(this.x, this.y);

      // Base shadow
      ctx.fillStyle = "rgba(18, 10, 4, 0.45)";
      ctx.beginPath();
      ctx.ellipse(0, hh + 3, hw * 0.95, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wound thread body (or bare wooden core when used)
      if (this.used) {
        ctx.fillStyle = "rgba(62, 39, 21, 0.72)";
        ctx.fillRect(-hw * 0.42, -hh + 8, hw * 0.84, this.height - 16);
      } else {
        ctx.fillStyle = this.threadColor;
        ctx.fillRect(-hw * 0.78, -hh + 8, hw * 1.56, this.height - 16);

        // Horizontal thread ribs
        ctx.strokeStyle = "rgba(255, 245, 224, 0.35)";
        ctx.lineWidth = 1.5;
        for (let ty = -hh + 14; ty <= hh - 14; ty += 6) {
          ctx.beginPath();
          ctx.moveTo(-hw * 0.76, ty);
          ctx.lineTo(hw * 0.76, ty);
          ctx.stroke();
        }
      }

      // Spindle hole top highlight
      ctx.fillStyle = c.wheatGold;
      ctx.strokeStyle = c.woodDark;
      ctx.lineWidth = 2;

      ctx.fillRect(-hw, -hh, this.width, 9);
      ctx.strokeRect(-hw, -hh, this.width, 9);

      ctx.fillRect(-hw, hh - 9, this.width, 9);
      ctx.strokeRect(-hw, hh - 9, this.width, 9);

      // Small loose thread tail
      ctx.strokeStyle = c.wheatBright;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(hw * 0.78, 2);
      ctx.quadraticCurveTo(hw + 12, -2, hw + 10, 14);
      ctx.stroke();

      ctx.restore();
    }
  }

  class Launcher {
    constructor(x, y) {
      this.x = x;
      this.y = y;
    }

    draw(ctx, c, loadedBobbin) {
      ctx.save();
      ctx.translate(this.x, this.y);

      // Wooden plinth shadow
      ctx.fillStyle = "rgba(18, 10, 4, 0.5)";
      ctx.beginPath();
      ctx.ellipse(0, 8, 40, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Base block
      ctx.fillStyle = c.woodDark;
      ctx.fillRect(-32, -8, 64, 16);
      ctx.strokeStyle = c.wheatGold;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-32, -8, 64, 16);

      // Rear fork
      ctx.fillStyle = c.woodLight;
      ctx.beginPath();
      ctx.moveTo(-16, -8);
      ctx.lineTo(-26, -68);
      ctx.lineTo(-14, -68);
      ctx.lineTo(-6, -8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = c.woodDark;
      ctx.stroke();

      // Elastic band behind bobbin
      ctx.strokeStyle = c.wheatBright;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-20, -62);
      ctx.lineTo(0, -56);
      ctx.lineTo(20, -62);
      ctx.stroke();

      // Front fork
      ctx.fillStyle = c.woodLight;
      ctx.beginPath();
      ctx.moveTo(6, -8);
      ctx.lineTo(14, -68);
      ctx.lineTo(26, -68);
      ctx.lineTo(16, -8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = c.woodDark;
      ctx.stroke();

      // Loaded bobbin preview
      if (loadedBobbin) {
        ctx.save();
        ctx.translate(0, -56);
        const oldX = loadedBobbin.x;
        const oldY = loadedBobbin.y;
        loadedBobbin.x = 0;
        loadedBobbin.y = 0;
        loadedBobbin.draw(ctx, c);
        loadedBobbin.x = oldX;
        loadedBobbin.y = oldY;
        ctx.restore();
      }

      ctx.restore();
    }
  }

  function closestPointOnSegment(px, py, x1, y1, x2, y2) {
    const sx = x2 - x1;
    const sy = y2 - y1;
    const lenSq = sx * sx + sy * sy;
    if (lenSq === 0) {
      return { x: x1, y: y1 };
    }
    const t = Math.max(0, Math.min(1, ((px - x1) * sx + (py - y1) * sy) / lenSq));
    return { x: x1 + t * sx, y: y1 + t * sy };
  }

  function resolveWallReflection(shuttle, wall, bounce) {
    const closest = closestPointOnSegment(
      shuttle.x,
      shuttle.y,
      wall.x1,
      wall.y1,
      wall.x2,
      wall.y2
    );

    let dx = shuttle.x - closest.x;
    let dy = shuttle.y - closest.y;
    let dist = Math.hypot(dx, dy);

    if (dist >= shuttle.radius) {
      return false;
    }

    if (dist < 0.0001) {
      // Fallback to segment perpendicular normal if centered on the line
      const segDx = wall.x2 - wall.x1;
      const segDy = wall.y2 - wall.y1;
      const segLen = Math.hypot(segDx, segDy) || 1;
      dx = -segDy / segLen;
      dy = segDx / segLen;
      if (dx * shuttle.vx + dy * shuttle.vy > 0) {
        dx = -dx;
        dy = -dy;
      }
      dist = 1;
    }

    const nx = dx / dist;
    const ny = dy / dist;

    // Push shuttle outside the wall segment to prevent sticking or tunnelling
    const overlap = shuttle.radius - dist + 0.5;
    shuttle.x += nx * overlap;
    shuttle.y += ny * overlap;

    const dot = shuttle.vx * nx + shuttle.vy * ny;
    if (dot < 0) {
      shuttle.vx = (shuttle.vx - 2 * dot * nx) * bounce;
      shuttle.vy = (shuttle.vy - 2 * dot * ny) * bounce;
      shuttle.bounces += 1;
      return true;
    }

    return false;
  }

  class ThreadShuttle {
    constructor(x, y, vx, vy) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.radius = 10;
      this.active = true;
      this.bounces = 0;
      this.trail = [{ x: x, y: y }];
      this.maxTrail = 24;
    }

    updateStep(dt, gravity, width, height, walls, bounce, windX, windY) {
      if (!this.active) {
        return;
      }

      this.vx += (windX || 0) * dt;
      this.vy += (gravity + (windY || 0)) * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      if (walls && walls.length > 0) {
        for (let i = 0; i < walls.length; i += 1) {
          resolveWallReflection(this, walls[i], bounce);
        }
      }

      const last = this.trail[this.trail.length - 1];
      if (!last || Math.hypot(this.x - last.x, this.y - last.y) >= 8) {
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrail) {
          this.trail.shift();
        }
      }

      if (this.x < -60 || this.x > width + 60 || this.y > height - 78) {
        this.active = false;
      }
    }

    draw(ctx, c) {
      // Draw trailing thread
      if (this.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = c.wheatBright;
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(this.trail[0].x, this.trail[0].y);
        for (let i = 1; i < this.trail.length; i += 1) {
          ctx.lineTo(this.trail[i].x, this.trail[i].y);
        }
        ctx.stroke();
        ctx.restore();
      }

      const angle = Math.atan2(this.vy, this.vx);
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(angle);

      // Pointed wooden shuttle body
      ctx.fillStyle = c.wheatGold;
      ctx.strokeStyle = c.woodDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.quadraticCurveTo(6, -10, -14, -6);
      ctx.lineTo(-18, 0);
      ctx.lineTo(-14, 6);
      ctx.quadraticCurveTo(6, 10, 18, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wound crimson thread core
      ctx.fillStyle = c.threadRed;
      ctx.beginPath();
      ctx.ellipse(-1, 0, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  class Hopper {
    constructor(x, y, width, height, cyclePeriod, phaseOffset, idle, rail) {
      this.x = x;
      this.y = y;
      this.width = width || 62;
      this.height = height || 48;
      this.cyclePeriod = cyclePeriod || 4.0;
      this.timer = phaseOffset || 0;
      this.idle = Boolean(idle);
      this.rail = rail || null;
      this.railTime = phaseOffset || 0;
      this.clogged = false;
      this.update(0);
    }

    update(dt) {
      if (this.rail) {
        this.railTime += dt;
        const speed = this.rail.speed || 1.2;
        const t = 0.5 + 0.5 * Math.sin(this.railTime * speed);
        this.x = this.rail.x1 + (this.rail.x2 - this.rail.x1) * t;
        this.y = this.rail.y1 + (this.rail.y2 - this.rail.y1) * t;
      }

      if (this.idle) {
        this.clogged = false;
        return;
      }
      this.timer += dt;
      const t = ((this.timer % this.cyclePeriod) + this.cyclePeriod) % this.cyclePeriod;
      this.clogged = t >= this.cyclePeriod * 0.5;
    }

    drawRail(ctx, c) {
      if (!this.rail) {
        return;
      }
      const r = this.rail;
      ctx.save();
      ctx.lineCap = "round";

      // Rail shadow
      ctx.strokeStyle = "rgba(18, 10, 4, 0.45)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(r.x1, r.y1 + 3);
      ctx.lineTo(r.x2, r.y2 + 3);
      ctx.stroke();

      // Iron rail bar
      ctx.strokeStyle = c.woodDark;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(r.x1, r.y1);
      ctx.lineTo(r.x2, r.y2);
      ctx.stroke();

      // Brass track highlight
      ctx.strokeStyle = c.wheatGold;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(r.x1, r.y1);
      ctx.lineTo(r.x2, r.y2);
      ctx.stroke();
      ctx.setLineDash([]);

      // End brackets
      ctx.fillStyle = c.wheatBright;
      ctx.strokeStyle = c.woodDark;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(r.x1, r.y1, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r.x2, r.y2, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    containsCircle(cx, cy, r) {
      const hw = this.width * 0.5;
      const hh = this.height * 0.5;
      const closestX = Math.max(this.x - hw, Math.min(cx, this.x + hw));
      const closestY = Math.max(this.y - hh, Math.min(cy, this.y + hh));
      const dx = cx - closestX;
      const dy = cy - closestY;
      return dx * dx + dy * dy <= r * r;
    }

    draw(ctx, c) {
      const hw = this.width * 0.5;
      const hh = this.height * 0.5;

      ctx.save();
      ctx.translate(this.x, this.y);

      // Drop shadow
      ctx.fillStyle = "rgba(18, 10, 4, 0.42)";
      ctx.beginPath();
      ctx.moveTo(-hw, -hh + 4);
      ctx.lineTo(hw, -hh + 4);
      ctx.lineTo(hw * 0.55, hh + 4);
      ctx.lineTo(-hw * 0.55, hh + 4);
      ctx.closePath();
      ctx.fill();

      // Trapezoid hopper body
      ctx.fillStyle = this.clogged ? "#5e2d24" : "#3a291a";
      ctx.strokeStyle = this.clogged ? c.threadRed : c.wheatGold;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-hw, -hh);
      ctx.lineTo(hw, -hh);
      ctx.lineTo(hw * 0.55, hh);
      ctx.lineTo(-hw * 0.55, hh);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Top rim
      ctx.fillStyle = c.woodLight;
      ctx.fillRect(-hw - 4, -hh - 6, this.width + 8, 8);
      ctx.strokeStyle = c.woodDark;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-hw - 4, -hh - 6, this.width + 8, 8);

      if (this.clogged) {
        // Clogged grain & tangled thread plug
        ctx.fillStyle = c.threadRed;
        ctx.beginPath();
        ctx.moveTo(-hw * 0.72, -hh + 10);
        ctx.lineTo(hw * 0.72, -hh + 10);
        ctx.lineTo(hw * 0.5, hh - 8);
        ctx.lineTo(-hw * 0.5, hh - 8);
        ctx.closePath();
        ctx.fill();

        // Crossed snag lines
        ctx.strokeStyle = c.wheatBright;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, -8);
        ctx.lineTo(14, 10);
        ctx.moveTo(14, -8);
        ctx.lineTo(-14, 10);
        ctx.stroke();

        ctx.font = "bold 10px Georgia, serif";
        ctx.fillStyle = c.cream;
        ctx.textAlign = "center";
        ctx.fillText("CLOGGED", 0, -hh - 11);
      } else {
        // Open flow chevrons
        ctx.strokeStyle = c.wheatGold;
        ctx.lineWidth = 2;
        for (let oy = -8; oy <= 8; oy += 10) {
          ctx.beginPath();
          ctx.moveTo(-10, oy - 3);
          ctx.lineTo(0, oy + 4);
          ctx.lineTo(10, oy - 3);
          ctx.stroke();
        }

        ctx.font = "bold 10px Georgia, serif";
        ctx.fillStyle = c.wheatBright;
        ctx.textAlign = "center";
        ctx.fillText("OPEN", 0, -hh - 11);
      }

      ctx.restore();
    }
  }

  class GrainParticle {
    constructor(x, y, vx, vy, radius, maxLife, color) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.radius = radius || 2.5;
      this.life = maxLife || 0.65;
      this.maxLife = this.life;
      this.color = color || "#f8dc94";
    }

    update(dt) {
      this.vy += 90 * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.life -= dt;
    }

    draw(ctx) {
      if (this.life <= 0) {
        return;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  GB.DustMote = DustMote;
  GB.GrainParticle = GrainParticle;
  GB.Bobbin = Bobbin;
  GB.ThreadSpool = ThreadSpool;
  GB.Launcher = Launcher;
  GB.ThreadShuttle = ThreadShuttle;
  GB.Hopper = Hopper;
})();
