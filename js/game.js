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

      this.states = this.config.STATES;
      this.state = this.states.MENU;
      this.currentLevelIndex = 0;
      this.elapsed = 0;
      this.lastDt = 0;
      this.lastTime = 0;
      this.rafId = null;
      this.running = false;

      this.motes = [];
      for (let i = 0; i < this.config.DUST_COUNT; i += 1) {
        this.motes.push(
          new GB.DustMote(this.config.CANVAS_WIDTH, this.config.CANVAS_HEIGHT)
        );
      }
      this.particles = [];

      this.launcher = null;
      this.bobbins = [];
      this.nextBobbinOrder = 1;
      this.spools = [];
      this.threadLeft = 0;
      this.seamProgress = 0;
      this.score = 0;
      this.levelTime = 0;
      this.progress = this.loadProgress();
      this.selectedLevelIndex = 0;
      this.levelButtons = [];
      this.audioCtx = null;
      this.muted = false;
      this.walls = [];
      this.wind = { x: 0, y: 0 };
      this.hoppers = [];
      this.shuttles = [];
      this.particles = [];
      this.physicsAccumulator = 0;
      this.aimAngle = -0.68;
      this.aimPower = 0.78;
      this.loadedBobbin = new GB.Bobbin(0, 0, 14, this.config.COLORS.threadRed);
      this.loadLevel(this.currentLevelIndex);

      this.tick = this.loop.bind(this);
    }

    getLaunchAnchor() {
      if (!this.launcher) {
        return { x: 185, y: 462 };
      }
      return { x: this.launcher.x, y: this.launcher.y - 56 };
    }

    getKeyboardLaunchVelocity() {
      const speed = this.aimPower * this.config.MAX_LAUNCH_SPEED;
      return {
        vx: Math.cos(this.aimAngle) * speed,
        vy: Math.sin(this.aimAngle) * speed
      };
    }

    getDragLaunchVelocity(drag) {
      const pullX = drag.startX - drag.endX;
      const pullY = drag.startY - drag.endY;
      const dist = Math.hypot(pullX, pullY);
      if (dist < this.config.MIN_DRAG_DISTANCE) {
        return null;
      }
      const clamped = Math.min(dist, this.config.MAX_DRAG_DISTANCE);
      const ratio = clamped / this.config.MAX_DRAG_DISTANCE;
      const speed = ratio * this.config.MAX_LAUNCH_SPEED;
      return {
        vx: (pullX / dist) * speed,
        vy: (pullY / dist) * speed
      };
    }

    initAudio() {
      if (this.audioCtx) {
        if (this.audioCtx.state === "suspended") {
          try {
            this.audioCtx.resume();
          } catch (err) {
            // Ignore audio resume errors
          }
        }
        return;
      }
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.audioCtx = new AudioCtx();
        }
      } catch (err) {
        this.audioCtx = null;
      }
    }

    playTone(freq, endFreq, duration, type, volume, delay) {
      if (this.muted || !this.audioCtx) {
        return;
      }
      try {
        const now = this.audioCtx.currentTime + (delay || 0);
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = type || "triangle";
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq && endFreq !== freq) {
          osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume || 0.08, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (err) {
        // Ignore audio scheduling errors
      }
    }

    playBeep(kind) {
      if (this.muted) {
        return;
      }
      this.initAudio();
      if (kind === "action") {
        this.playTone(300, 480, 0.11, "triangle", 0.08, 0);
      } else if (kind === "success") {
        this.playTone(523, 523, 0.1, "sine", 0.09, 0);
        this.playTone(659, 659, 0.16, "sine", 0.09, 0.09);
      } else if (kind === "damage") {
        this.playTone(210, 95, 0.22, "sawtooth", 0.07, 0);
      } else if (kind === "win") {
        this.playTone(523, 523, 0.11, "triangle", 0.09, 0);
        this.playTone(659, 659, 0.11, "triangle", 0.09, 0.1);
        this.playTone(784, 988, 0.24, "triangle", 0.1, 0.2);
      }
    }

    launchShuttle(vx, vy) {
      if (this.threadLeft <= 0) {
        return;
      }
      this.threadLeft -= 1;

      // Mark one remaining spool as empty
      for (let i = this.spools.length - 1; i >= 0; i -= 1) {
        if (!this.spools[i].used) {
          this.spools[i].used = true;
          break;
        }
      }

      const anchor = this.getLaunchAnchor();
      this.shuttles.push(new GB.ThreadShuttle(anchor.x, anchor.y, vx, vy));
      this.spawnDustBurst(anchor.x, anchor.y, 10, this.config.COLORS.wheatBright);
      this.playBeep("action");
    }

    spawnDustBurst(x, y, count, color) {
      const maxTotal = this.config.MAX_PARTICLES || 200;
      const room = Math.max(0, maxTotal - this.motes.length - this.particles.length);
      const n = Math.min(count, room);
      for (let i = 0; i < n; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 35 + Math.random() * 115;
        const radius = 1.6 + Math.random() * 2.8;
        const life = 0.4 + Math.random() * 0.45;
        this.particles.push(
          new GB.GrainParticle(
            x,
            y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed - 25,
            radius,
            life,
            color || this.config.COLORS.wheatGold
          )
        );
      }
    }

    loadLevel(index) {
      this.currentLevelIndex = Math.max(0, Math.min(index, this.levels.length - 1));
      const level = this.levels[this.currentLevelIndex];

      this.launcher = level.launcher
        ? new GB.Launcher(level.launcher.x, level.launcher.y)
        : new GB.Launcher(185, 518);

      this.bobbins = (level.bobbins || []).map(function (b, idx) {
        return new GB.Bobbin(b.x, b.y, b.r, b.color, idx + 1);
      });
      this.nextBobbinOrder = 1;

      this.spools = (level.spools || []).map(function (s) {
        return new GB.ThreadSpool(s.x, s.y, s.w, s.h, s.color);
      });
      this.threadLeft = this.spools.length;
      this.seamProgress = 0;
      this.levelTime = 0;

      this.wind = level.wind
        ? { x: level.wind.x || 0, y: level.wind.y || 0 }
        : { x: 0, y: 0 };

      this.walls = (level.walls || []).map(function (w) {
        const copy = Object.assign({}, w);
        if (copy.spinSpeed) {
          const half = (copy.length || 120) * 0.5;
          const dx = Math.cos(copy.angle || 0) * half;
          const dy = Math.sin(copy.angle || 0) * half;
          copy.x1 = copy.cx - dx;
          copy.y1 = copy.cy - dy;
          copy.x2 = copy.cx + dx;
          copy.y2 = copy.cy + dy;
        }
        return copy;
      });
      this.hoppers = (level.hoppers || []).map(function (hp) {
        return new GB.Hopper(
          hp.x,
          hp.y,
          hp.w,
          hp.h,
          hp.cyclePeriod,
          hp.phaseOffset,
          hp.idle,
          hp.rail
        );
      });
      this.shuttles = [];
      this.particles = [];
      this.physicsAccumulator = 0;
    }

    loadProgress() {
      const fallback = { unlockedLevel: 1, bestScores: {} };
      try {
        const raw = window.localStorage.getItem(this.config.STORAGE_KEY);
        if (!raw) {
          return fallback;
        }
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") {
          return fallback;
        }
        const unlocked = Math.max(
          1,
          Math.min(this.levels.length, Number(parsed.unlockedLevel) || 1)
        );
        const bestScores =
          parsed.bestScores && typeof parsed.bestScores === "object"
            ? parsed.bestScores
            : {};
        return { unlockedLevel: unlocked, bestScores: bestScores };
      } catch (err) {
        return fallback;
      }
    }

    saveProgress() {
      try {
        window.localStorage.setItem(
          this.config.STORAGE_KEY,
          JSON.stringify(this.progress)
        );
      } catch (err) {
        // Ignore storage errors (private mode / quota / blocked)
      }
    }

    recordWinProgress() {
      const level = this.levels[this.currentLevelIndex];
      if (!level) {
        return;
      }
      const key = String(level.id);
      const prevBest = Number(this.progress.bestScores[key]) || 0;
      if (this.score > prevBest) {
        this.progress.bestScores[key] = this.score;
      }
      const nextUnlock = Math.min(this.levels.length, level.id + 1);
      if (nextUnlock > this.progress.unlockedLevel) {
        this.progress.unlockedLevel = nextUnlock;
      }
      this.saveProgress();
    }

    setState(nextState) {
      if (Object.values(this.states).includes(nextState)) {
        this.state = nextState;
      }
    }

    start() {
      // Ensure only one animation loop and one set of input listeners
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.input.detach();
      this.input.attach();
      this.running = true;
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }

    stop() {
      this.running = false;
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.input.detach();
    }

    loop(now) {
      if (!this.running) {
        this.rafId = null;
        return;
      }
      const rawDt = Math.max(0, (now - this.lastTime) / 1000);
      const dt = Math.min(rawDt, this.config.DT_CAP);
      this.lastTime = now;
      this.lastDt = dt;

      this.handleInput();
      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(this.tick);
    }

    handleInput() {
      const enterPressed = this.input.consumePress("Enter");
      const pausePressed = this.input.consumePress("KeyP");
      const resetPressed = this.input.consumePress("KeyR");
      const spacePressed = this.input.consumePress("Space");
      const mutePressed = this.input.consumePress("KeyM");
      const helpPressed = this.input.consumePress("KeyH");
      const escPressed = this.input.consumePress("Escape");
      const releasedDrag = this.input.consumeMouseRelease();

      if (enterPressed || pausePressed || resetPressed || spacePressed || helpPressed || releasedDrag) {
        this.initAudio();
      }

      if (mutePressed) {
        this.muted = !this.muted;
        if (!this.muted) {
          this.initAudio();
        }
      }

      if (this.state === this.states.HOW_TO_PLAY) {
        if (helpPressed || enterPressed || escPressed) {
          this.setState(this.states.MENU);
        }
        this.input.clearPressed();
        return;
      }

      if (this.state === this.states.MENU) {
        if (helpPressed) {
          this.setState(this.states.HOW_TO_PLAY);
          this.input.clearPressed();
          return;
        }
        // Keyboard 1-5 selects and starts an unlocked level
        for (let i = 0; i < this.levels.length; i += 1) {
          if (this.input.consumePress("Digit" + (i + 1)) && i < this.progress.unlockedLevel) {
            this.selectedLevelIndex = i;
            this.score = 0;
            this.loadLevel(i);
            this.setState(this.states.PLAYING);
            this.input.clearPressed();
            return;
          }
        }
        // Mouse click on a level select card
        if (releasedDrag && Math.hypot(releasedDrag.dx, releasedDrag.dy) < 12) {
          const px = releasedDrag.endX;
          const py = releasedDrag.endY;
          for (let i = 0; i < this.levelButtons.length; i += 1) {
            const btn = this.levelButtons[i];
            if (
              px >= btn.x &&
              px <= btn.x + btn.w &&
              py >= btn.y &&
              py <= btn.y + btn.h &&
              btn.unlocked
            ) {
              this.selectedLevelIndex = btn.index;
              this.score = 0;
              this.loadLevel(btn.index);
              this.setState(this.states.PLAYING);
              this.input.clearPressed();
              return;
            }
          }
        }
        if (enterPressed) {
          this.score = 0;
          this.loadLevel(this.selectedLevelIndex);
          this.setState(this.states.PLAYING);
        }
      } else if (
        this.state === this.states.WIN &&
        enterPressed
      ) {
        const nextIdx = Math.min(this.levels.length - 1, this.currentLevelIndex + 1);
        this.selectedLevelIndex = nextIdx;
        this.score = 0;
        this.loadLevel(nextIdx);
        this.setState(this.states.PLAYING);
      } else if (
        this.state === this.states.LOSE &&
        enterPressed
      ) {
        this.resetLevel();
      } else if (this.state === this.states.PLAYING && pausePressed) {
        this.setState(this.states.PAUSED);
      } else if (this.state === this.states.PAUSED && pausePressed) {
        this.setState(this.states.PLAYING);
      } else if (resetPressed && this.state !== this.states.MENU) {
        this.resetLevel();
      } else if (this.state === this.states.PLAYING) {
        if (releasedDrag) {
          const vel = this.getDragLaunchVelocity(releasedDrag);
          if (vel) {
            this.launchShuttle(vel.vx, vel.vy);
          }
        } else if (spacePressed) {
          const vel = this.getKeyboardLaunchVelocity();
          this.launchShuttle(vel.vx, vel.vy);
        }
      }

      this.input.clearPressed();
    }

    resetLevel() {
      // Resets thread, spools, bobbins, hoppers, seam, shuttles, and timer for the current level
      this.loadLevel(this.currentLevelIndex);
      this.aimAngle = -0.68;
      this.aimPower = 0.78;
      this.input.reset();
      this.setState(this.states.PLAYING);
    }

    restart() {
      this.score = 0;
      this.loadLevel(0);
      this.elapsed = 0;
      this.aimAngle = -0.68;
      this.aimPower = 0.78;
      this.input.reset();
      this.setState(this.states.PLAYING);
    }

    update(dt) {
      if (this.state === this.states.PAUSED) {
        return;
      }

      this.elapsed += dt;
      for (let i = 0; i < this.motes.length; i += 1) {
        this.motes[i].update(dt);
      }
      for (let i = this.particles.length - 1; i >= 0; i -= 1) {
        this.particles[i].update(dt);
        if (this.particles[i].life <= 0) {
          this.particles.splice(i, 1);
        }
      }

      if (this.state === this.states.PLAYING) {
        for (let bIdx = 0; bIdx < this.bobbins.length; bIdx += 1) {
          this.bobbins[bIdx].update(dt);
        }
        this.levelTime += dt;
        const currentLevel = this.levels[this.currentLevelIndex];
        if (currentLevel && currentLevel.timeLimit && this.levelTime >= currentLevel.timeLimit) {
          this.levelTime = currentLevel.timeLimit;
          this.setState(this.states.LOSE);
          return;
        }
        const axis = this.input.getArrowAxis();
        if (axis.y !== 0) {
          this.aimAngle = Math.max(-1.42, Math.min(-0.08, this.aimAngle + axis.y * 1.4 * dt));
        }
        if (axis.x !== 0) {
          this.aimPower = Math.max(0.35, Math.min(1.0, this.aimPower + axis.x * 0.75 * dt));
        }

        for (let i = 0; i < this.hoppers.length; i += 1) {
          this.hoppers[i].update(dt);
        }

        // Rotate any spinning bumpers
        for (let wIdx = 0; wIdx < this.walls.length; wIdx += 1) {
          const wall = this.walls[wIdx];
          if (wall.spinSpeed) {
            wall.angle = (wall.angle || 0) + wall.spinSpeed * dt;
            const half = (wall.length || 120) * 0.5;
            const dx = Math.cos(wall.angle) * half;
            const dy = Math.sin(wall.angle) * half;
            wall.x1 = wall.cx - dx;
            wall.y1 = wall.cy - dy;
            wall.x2 = wall.cx + dx;
            wall.y2 = wall.cy + dy;
          }
        }

        // Fixed physics substep loop to prevent shuttle tunnelling
        const fixedStep = this.config.FIXED_STEP;
        const bounce = this.config.WALL_BOUNCE;
        this.physicsAccumulator += dt;

        while (this.physicsAccumulator >= fixedStep) {
          for (let i = this.shuttles.length - 1; i >= 0; i -= 1) {
            const shuttle = this.shuttles[i];
            const prevBounces = shuttle.bounces;
            shuttle.updateStep(
              fixedStep,
              this.config.GRAVITY,
              this.config.CANVAS_WIDTH,
              this.config.CANVAS_HEIGHT,
              this.walls,
              bounce,
              this.wind.x,
              this.wind.y
            );
            if (shuttle.bounces > prevBounces) {
              this.spawnDustBurst(shuttle.x, shuttle.y, 8, this.config.COLORS.wheatGold);
            }

            // A clogged hopper snags the shuttle and ends the shot
            if (shuttle.active) {
              for (let hIdx = 0; hIdx < this.hoppers.length; hIdx += 1) {
                const hopper = this.hoppers[hIdx];
                if (hopper.clogged && hopper.containsCircle(shuttle.x, shuttle.y, shuttle.radius)) {
                  this.spawnDustBurst(shuttle.x, shuttle.y, 12, this.config.COLORS.threadRed);
                  this.playBeep("damage");
                  shuttle.active = false;
                  break;
                }
              }
            }

            if (!shuttle.active) {
              this.shuttles.splice(i, 1);
              continue;
            }

            // A bobbin winds only after >= 1 bumper bounce and only in order
            if (shuttle.bounces >= 1) {
              for (let j = 0; j < this.bobbins.length; j += 1) {
                const bobbin = this.bobbins[j];
                if (!bobbin.wound && bobbin.order === this.nextBobbinOrder) {
                  const hitDist = Math.hypot(shuttle.x - bobbin.x, shuttle.y - bobbin.y);
                  if (hitDist <= shuttle.radius + bobbin.radius) {
                    bobbin.wound = true;
                    bobbin.triggerSpin();
                    this.spawnDustBurst(bobbin.x, bobbin.y, 14, this.config.COLORS.wheatBright);
                    this.playBeep("success");
                    this.nextBobbinOrder += 1;
                    this.seamProgress += 1;
                    this.score += 150 + shuttle.bounces * 25;
                  }
                  break;
                }
              }
            }
          }
          this.physicsAccumulator -= fixedStep;
        }

        // WIN when seam is full; LOSE when spools are empty and no shuttles remain in flight
        if (this.bobbins.length > 0 && this.seamProgress >= this.bobbins.length) {
          this.recordWinProgress();
          this.playBeep("win");
          this.setState(this.states.WIN);
        } else if (this.threadLeft <= 0 && this.shuttles.length === 0) {
          this.playBeep("damage");
          this.setState(this.states.LOSE);
        }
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

      if (this.state === this.states.MENU) {
        this.drawTitleScreen(ctx, w, h, c);
      } else if (this.state === this.states.HOW_TO_PLAY) {
        this.drawHowToPlayScreen(ctx, w, h, c);
      } else if (this.state === this.states.PLAYING) {
        this.drawPlayingScreen(ctx, w, h, c);
      } else if (this.state === this.states.PAUSED) {
        this.drawPlayingScreen(ctx, w, h, c);
        this.drawOverlay(ctx, w, h, c, "PAUSED", "P: Resume  |  R: Reset Level");
      } else if (this.state === this.states.WIN) {
        this.drawPlayingScreen(ctx, w, h, c);
        this.drawOverlay(ctx, w, h, c, "YOU WIN", "ENTER: Play Again  |  R: Reset Level");
      } else if (this.state === this.states.LOSE) {
        this.drawPlayingScreen(ctx, w, h, c);
        this.drawOverlay(ctx, w, h, c, "GAME OVER", "ENTER: Retry  |  R: Reset Level");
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

      // Level select row (unlock order + best scores from localStorage)
      const count = this.levels.length;
      const btnW = 126;
      const btnH = 66;
      const gap = 16;
      const totalW = count * btnW + (count - 1) * gap;
      const startX = w * 0.5 - totalW * 0.5;
      const btnY = 448;
      this.levelButtons = [];

      for (let i = 0; i < count; i += 1) {
        const lvl = this.levels[i];
        const unlocked = lvl.id <= this.progress.unlockedLevel;
        const selected = i === this.selectedLevelIndex;
        const best = Number(this.progress.bestScores[String(lvl.id)]) || 0;
        const bx = startX + i * (btnW + gap);

        this.levelButtons.push({
          index: i,
          x: bx,
          y: btnY,
          w: btnW,
          h: btnH,
          unlocked: unlocked
        });

        ctx.fillStyle = unlocked
          ? selected
            ? "rgba(111, 73, 41, 0.95)"
            : "rgba(46, 30, 16, 0.9)"
          : "rgba(28, 18, 10, 0.72)";
        ctx.fillRect(bx, btnY, btnW, btnH);

        ctx.strokeStyle = unlocked
          ? selected
            ? c.wheatBright
            : c.wheatGold
          : "rgba(140, 110, 80, 0.45)";
        ctx.lineWidth = selected ? 2.5 : 1.5;
        ctx.strokeRect(bx, btnY, btnW, btnH);

        ctx.font = "bold 16px Georgia, serif";
        ctx.fillStyle = unlocked ? c.wheatBright : "rgba(210, 190, 165, 0.45)";
        ctx.fillText(
          unlocked ? "Level " + lvl.id : "Locked " + lvl.id,
          bx + btnW * 0.5,
          btnY + 24
        );

        ctx.font = "12px Georgia, serif";
        ctx.fillStyle = unlocked ? c.cream : "rgba(210, 190, 165, 0.35)";
        ctx.fillText(
          unlocked ? "Best: " + best : "Clear #" + (lvl.id - 1),
          bx + btnW * 0.5,
          btnY + 46
        );
      }

      // Subtle footer info
      ctx.font = "16px Georgia, serif";
      ctx.fillStyle = c.wheatBright;
      ctx.fillText(
        "Click Level (1-" + this.levels.length + ") or ENTER to Start  •  H: How to Play  •  M: " +
        (this.muted ? "Muted" : "Mute"),
        w * 0.5,
        h - 40
      );

      ctx.restore();
    }

    drawHowToPlayScreen(ctx, w, h, c) {
      const cardW = 580;
      const cardH = 340;
      const cardX = w * 0.5 - cardW * 0.5;
      const cardY = h * 0.5 - cardH * 0.5;

      ctx.save();
      ctx.fillStyle = "rgba(18, 10, 4, 0.72)";
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "rgba(46, 30, 16, 0.96)";
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.strokeStyle = c.wheatGold;
      ctx.lineWidth = 3;
      ctx.strokeRect(cardX, cardY, cardW, cardH);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.font = "bold 40px Georgia, serif";
      ctx.fillStyle = c.wheatBright;
      ctx.fillText("HOW TO PLAY", w * 0.5, cardY + 52);

      ctx.strokeStyle = "rgba(231, 184, 93, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cardX + 48, cardY + 86);
      ctx.lineTo(cardX + cardW - 48, cardY + 86);
      ctx.stroke();

      const lines = [
        "Mouse drag to aim and release (or arrows and Space)",
        "P  —  Pause / Resume",
        "R  —  Restart current level",
        "M  —  Mute / Unmute audio"
      ];

      ctx.font = "19px Georgia, serif";
      ctx.fillStyle = c.cream;
      for (let i = 0; i < lines.length; i += 1) {
        ctx.fillText(lines[i], w * 0.5, cardY + 132 + i * 38);
      }

      ctx.font = "bold 16px Georgia, serif";
      ctx.fillStyle = c.wheatGold;
      ctx.fillText("Press H, ESC, or ENTER to return", w * 0.5, cardY + cardH - 36);
      ctx.restore();
    }

    drawTerracedElevator(ctx, level, h, c) {
      const terraces = level.terraces || [];
      const floorY = h - 82;

      // Background grain elevator tower silhouette
      ctx.save();
      ctx.fillStyle = "rgba(42, 26, 13, 0.55)";
      ctx.fillRect(670, 120, 190, floorY - 120);
      ctx.beginPath();
      ctx.moveTo(650, 120);
      ctx.lineTo(765, 62);
      ctx.lineTo(880, 120);
      ctx.closePath();
      ctx.fill();

      // Tower grain chute window
      ctx.fillStyle = "rgba(231, 184, 93, 0.25)";
      ctx.fillRect(740, 148, 50, 38);
      ctx.strokeStyle = c.woodLight;
      ctx.lineWidth = 2;
      ctx.strokeRect(740, 148, 50, 38);

      // Vertical elevator belt / pipe
      ctx.fillStyle = "rgba(62, 39, 21, 0.78)";
      ctx.fillRect(708, 120, 18, floorY - 120);
      ctx.fillStyle = c.wheatGold;
      for (let by = 140; by < floorY - 12; by += 36) {
        ctx.fillRect(704, by, 26, 8);
      }

      // Draw each terrace deck with support struts and wheat mounds
      for (let i = 0; i < terraces.length; i += 1) {
        const t = terraces[i];

        // Support posts down to the floor
        ctx.fillStyle = c.woodDark;
        ctx.fillRect(t.x + 14, t.y + t.h, 14, Math.max(0, floorY - (t.y + t.h)));
        ctx.fillRect(t.x + t.w - 28, t.y + t.h, 14, Math.max(0, floorY - (t.y + t.h)));

        // Cross brace
        if (floorY - (t.y + t.h) > 40) {
          ctx.strokeStyle = "rgba(62, 39, 21, 0.7)";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(t.x + 21, t.y + t.h + 8);
          ctx.lineTo(t.x + t.w - 21, floorY - 8);
          ctx.moveTo(t.x + t.w - 21, t.y + t.h + 8);
          ctx.lineTo(t.x + 21, floorY - 8);
          ctx.stroke();
        }

        // Golden grain mound on terrace
        if (t.mound) {
          ctx.fillStyle = "rgba(231, 184, 93, 0.42)";
          ctx.beginPath();
          ctx.moveTo(t.x + 18, t.y);
          ctx.quadraticCurveTo(t.x + t.w * 0.5, t.y - 16, t.x + t.w - 18, t.y);
          ctx.closePath();
          ctx.fill();
        }

        // Terrace plank deck
        ctx.fillStyle = c.woodLight;
        ctx.fillRect(t.x, t.y, t.w, t.h);
        ctx.strokeStyle = c.woodDark;
        ctx.lineWidth = 2;
        ctx.strokeRect(t.x, t.y, t.w, t.h);

        // Top highlight edge
        ctx.fillStyle = c.wheatGold;
        ctx.fillRect(t.x + 1, t.y + 1, t.w - 2, 4);
      }

      ctx.restore();
    }

    drawPlayingScreen(ctx, w, h, c) {
      const level = this.levels[this.currentLevelIndex] || {
        id: 1,
        name: "Threshing Floor",
        grainTarget: 5
      };

      // Terraced grain elevator scenery
      this.drawTerracedElevator(ctx, level, h, c);

      // Angled deflector wall segments
      this.drawWalls(ctx, this.walls, c);

      // Gentle wind arrow indicator when level has wind
      if (this.wind && (this.wind.x !== 0 || this.wind.y !== 0)) {
        this.drawWindArrow(ctx, c);
      }

      // Cycling open/clogged hoppers (rails drawn behind hoppers)
      for (let i = 0; i < this.hoppers.length; i += 1) {
        this.hoppers[i].drawRail(ctx, c);
      }
      for (let i = 0; i < this.hoppers.length; i += 1) {
        this.hoppers[i].draw(ctx, c);
      }

      // Thread spools on terraces
      for (let i = 0; i < this.spools.length; i += 1) {
        this.spools[i].draw(ctx, c);
      }

      // Drawn thread connecting wound bobbins in order (and active shuttle)
      this.drawDrawnThread(ctx, c);

      // Bobbins on terraces (showing required order and highlighting next)
      for (let i = 0; i < this.bobbins.length; i += 1) {
        const bobbin = this.bobbins[i];
        const isNext = !bobbin.wound && bobbin.order === this.nextBobbinOrder;
        bobbin.draw(ctx, c, isNext);
      }

      // Grain dust burst particles (total capped at MAX_PARTICLES = 200)
      for (let i = 0; i < this.particles.length; i += 1) {
        this.particles[i].draw(ctx);
      }

      // Launcher on lower terrace
      if (this.launcher) {
        this.launcher.draw(ctx, c, this.loadedBobbin);
      }

      // Short dotted aim preview (mouse drag or keyboard aim)
      const m = this.input.mouse;
      let previewVel = this.getKeyboardLaunchVelocity();
      if (m.dragging) {
        const dragVel = this.getDragLaunchVelocity({
          startX: m.startX,
          startY: m.startY,
          endX: m.x,
          endY: m.y
        });
        if (dragVel) {
          previewVel = dragVel;
        }
      }
      this.drawAimPreview(ctx, previewVel, c);

      // Active launched thread shuttles
      for (let i = 0; i < this.shuttles.length; i += 1) {
        this.shuttles[i].draw(ctx, c);
      }

      // Top HUD bar: Level, Score, Seam Progress, Thread, Spools, Time
      ctx.save();
      ctx.fillStyle = "rgba(30, 18, 9, 0.72)";
      ctx.fillRect(42, 16, w - 84, 58);
      ctx.strokeStyle = c.wheatGold;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(42, 16, w - 84, 58);

      const displayTime = level.timeLimit
        ? Math.max(0, level.timeLimit - this.levelTime)
        : this.levelTime;
      const mins = Math.floor(displayTime / 60);
      const secs = Math.floor(displayTime % 60);
      const timeStr =
        String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");

      const totalSpools = this.spools.length || 1;
      const threadPct = Math.round((this.threadLeft / totalSpools) * 100);

      // Left block: Level & Score
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.font = "bold 16px Georgia, serif";
      ctx.fillStyle = c.wheatBright;
      ctx.fillText(
        "Level " + level.id + "/" + this.levels.length + ": " + level.name,
        58,
        34
      );
      ctx.font = "14px Georgia, serif";
      ctx.fillStyle = c.cream;
      ctx.fillText(
        "Score: " + this.score + "   |   Time: " + timeStr,
        58,
        56
      );

      // Center block: Seam progress bar
      const seamRatio =
        this.bobbins.length > 0 ? this.seamProgress / this.bobbins.length : 0;
      const barW = 200;
      const barH = 14;
      const barX = w * 0.5 - barW * 0.5;
      const barY = 44;
      ctx.textAlign = "center";
      ctx.font = "bold 12px Georgia, serif";
      ctx.fillStyle = c.wheatBright;
      ctx.fillText(
        "SEAM PROGRESS  " + this.seamProgress + "/" + this.bobbins.length,
        w * 0.5,
        31
      );
      ctx.fillStyle = "rgba(18, 10, 4, 0.78)";
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = c.wheatGold;
      ctx.fillRect(barX, barY, barW * Math.min(1, seamRatio), barH);
      ctx.strokeStyle = c.wheatBright;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(barX, barY, barW, barH);

      // Right block: Thread & Spools + controls
      ctx.textAlign = "right";
      ctx.font = "bold 15px Georgia, serif";
      ctx.fillStyle = this.threadLeft > 0 ? c.wheatBright : "#f28b79";
      ctx.fillText(
        "Thread: " + threadPct + "%  |  Spools: " + this.threadLeft + "/" + this.spools.length,
        w - 58,
        34
      );
      ctx.font = "13px Georgia, serif";
      ctx.fillStyle = "rgba(251, 240, 217, 0.85)";
      ctx.fillText(
        "P: Pause  |  R: Reset  |  M: " + (this.muted ? "Muted" : "Mute"),
        w - 58,
        56
      );

      const spaceDown = this.input.isDown("Space");

      // Subtle mouse drag thread line
      if (m.dragging) {
        ctx.strokeStyle = c.wheatBright;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(m.startX, m.startY);
        ctx.lineTo(m.x, m.y);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = c.threadRed;
        ctx.beginPath();
        ctx.arc(m.startX, m.startY, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Optional per-level hints from levels.js
      if (level.hints && level.hints.length > 0) {
        ctx.textAlign = "center";
        ctx.font = "italic 14px Georgia, serif";
        ctx.fillStyle = "rgba(251, 240, 217, 0.85)";
        for (let hi = 0; hi < level.hints.length; hi += 1) {
          ctx.fillText(level.hints[hi], w * 0.5, 92 + hi * 18);
        }
      }

      // Compact bottom HUD readout: Next bobbins + aim info
      ctx.textAlign = "center";
      ctx.font = "15px Georgia, serif";
      ctx.fillStyle = "rgba(251, 240, 217, 0.9)";
      const deg = Math.round((-this.aimAngle * 180) / Math.PI);
      const pwr = Math.round(this.aimPower * 100);
      const remainingOrder = this.bobbins
        .filter(function (b) { return !b.wound; })
        .map(function (b) { return "#" + b.order; });
      const nextQueue = remainingOrder.length > 0 ? remainingOrder.join(" → ") : "DONE";
      ctx.fillText(
        "Next Bobbins: " + nextQueue +
        "  |  Aim: " + deg + "°  Power: " + pwr + "%" +
        "  |  Bounce first!" +
        (spaceDown ? "  [SPACE]" : ""),
        w * 0.5,
        h - 32
      );
      ctx.restore();
    }

    drawWalls(ctx, walls, c) {
      if (!walls || walls.length === 0) {
        return;
      }

      ctx.save();
      ctx.lineCap = "round";

      for (let i = 0; i < walls.length; i += 1) {
        const w = walls[i];

        // Drop shadow
        ctx.strokeStyle = "rgba(18, 10, 4, 0.5)";
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1 + 4);
        ctx.lineTo(w.x2, w.y2 + 4);
        ctx.stroke();

        // Dark wood body
        ctx.strokeStyle = c.woodDark;
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.lineTo(w.x2, w.y2);
        ctx.stroke();

        // Brass/gold reflecting edge highlight
        ctx.strokeStyle = c.wheatGold;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.lineTo(w.x2, w.y2);
        ctx.stroke();

        // End bolts
        ctx.fillStyle = c.wheatBright;
        ctx.beginPath();
        ctx.arc(w.x1, w.y1, 4, 0, Math.PI * 2);
        ctx.arc(w.x2, w.y2, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    drawDrawnThread(ctx, c) {
      const anchor = this.getLaunchAnchor();
      const woundBobbins = this.bobbins.filter(function (b) { return b.wound; });
      if (woundBobbins.length === 0 && this.shuttles.length === 0) {
        return;
      }

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Soft shadow beneath thread
      ctx.strokeStyle = "rgba(18, 10, 4, 0.45)";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y + 2);
      for (let i = 0; i < woundBobbins.length; i += 1) {
        ctx.lineTo(woundBobbins[i].x, woundBobbins[i].y + 2);
      }
      if (this.shuttles.length > 0) {
        const s = this.shuttles[this.shuttles.length - 1];
        ctx.lineTo(s.x, s.y + 2);
      }
      ctx.stroke();

      // Golden woven thread line
      ctx.strokeStyle = c.wheatBright;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      for (let i = 0; i < woundBobbins.length; i += 1) {
        ctx.lineTo(woundBobbins[i].x, woundBobbins[i].y);
      }
      if (this.shuttles.length > 0) {
        const s = this.shuttles[this.shuttles.length - 1];
        ctx.lineTo(s.x, s.y);
      }
      ctx.stroke();

      ctx.restore();
    }

    drawWindArrow(ctx, c) {
      const wx = this.wind.x;
      const wy = this.wind.y;
      const mag = Math.hypot(wx, wy);
      if (mag === 0) {
        return;
      }
      const angle = Math.atan2(wy, wx);
      const bx = 92;
      const by = 132;

      ctx.save();
      ctx.translate(bx, by);

      ctx.fillStyle = "rgba(30, 18, 9, 0.72)";
      ctx.strokeStyle = c.wheatGold;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.rotate(angle);
      ctx.strokeStyle = c.wheatBright;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.moveTo(6, -7);
      ctx.lineTo(14, 0);
      ctx.lineTo(6, 7);
      ctx.stroke();
      ctx.restore();

      ctx.font = "bold 11px Georgia, serif";
      ctx.fillStyle = c.cream;
      ctx.textAlign = "center";
      ctx.fillText("WIND", 0, 42);
      ctx.restore();
    }

    drawAimPreview(ctx, vel, c) {
      const anchor = this.getLaunchAnchor();
      const count = this.config.AIM_DOT_COUNT;
      const step = this.config.AIM_DOT_STEP;
      const g = this.config.GRAVITY;
      const wx = this.wind ? this.wind.x : 0;
      const wy = this.wind ? this.wind.y : 0;

      ctx.save();
      for (let i = 1; i <= count; i += 1) {
        const t = i * step;
        const px = anchor.x + vel.vx * t + 0.5 * wx * t * t;
        const py = anchor.y + vel.vy * t + 0.5 * (g + wy) * t * t;
        const alpha = 1 - i / (count + 1);
        const radius = Math.max(2.2, 5.2 - i * 0.3);

        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = i % 2 === 0 ? c.wheatGold : c.wheatBright;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawOverlay(ctx, w, h, c, title, subtitle) {
      const level = this.levels[this.currentLevelIndex] || { id: 1, name: "Level 1" };
      const displayTime = level.timeLimit
        ? Math.max(0, level.timeLimit - this.levelTime)
        : this.levelTime;
      const mins = Math.floor(displayTime / 60);
      const secs = Math.floor(displayTime % 60);
      const timeStr =
        String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");

      const cardW = 460;
      const cardH = 220;
      const cardX = w * 0.5 - cardW * 0.5;
      const cardY = h * 0.5 - cardH * 0.5;

      ctx.save();
      ctx.fillStyle = "rgba(18, 10, 4, 0.7)";
      ctx.fillRect(0, 0, w, h);

      // Framed wooden overlay card
      ctx.fillStyle = "rgba(46, 30, 16, 0.96)";
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.strokeStyle = c.wheatGold;
      ctx.lineWidth = 3;
      ctx.strokeRect(cardX, cardY, cardW, cardH);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.font = "bold 46px Georgia, serif";
      ctx.fillStyle = c.shadow;
      ctx.fillText(title, w * 0.5 + 2, cardY + 56);
      ctx.fillStyle = c.wheatBright;
      ctx.fillText(title, w * 0.5, cardY + 54);

      // Divider
      ctx.strokeStyle = "rgba(231, 184, 93, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cardX + 44, cardY + 90);
      ctx.lineTo(cardX + cardW - 44, cardY + 90);
      ctx.stroke();

      // Summary stats
      ctx.font = "16px Georgia, serif";
      ctx.fillStyle = c.cream;
      ctx.fillText(
        "Level " + level.id + ": " + level.name + "   |   Score: " + this.score,
        w * 0.5,
        cardY + 118
      );
      ctx.fillText(
        "Seam: " + this.seamProgress + "/" + this.bobbins.length +
        "   |   Spools: " + this.threadLeft + "/" + this.spools.length +
        "   |   Time: " + timeStr,
        w * 0.5,
        cardY + 146
      );

      // Key hints
      ctx.font = "bold 16px Georgia, serif";
      ctx.fillStyle = c.wheatGold;
      ctx.fillText(subtitle, w * 0.5, cardY + 186);
      ctx.restore();
    }
  }

  GB.Game = Game;
})();
