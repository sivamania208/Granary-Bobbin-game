(function () {
  "use strict";

  const GB = window.GB || (window.GB = {});

  class InputManager {
    constructor(canvas) {
      this.canvas = canvas || null;
      this.keys = new Set();
      this.pressed = new Set();
      this.mouse = {
        x: 0,
        y: 0,
        down: false,
        dragging: false,
        startX: 0,
        startY: 0,
        dx: 0,
        dy: 0
      };
      this.releasedDrag = null;

      this.preventCodes = new Set([
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Space"
      ]);

      this.onKeyDown = this.handleKeyDown.bind(this);
      this.onKeyUp = this.handleKeyUp.bind(this);
      this.onMouseDown = this.handleMouseDown.bind(this);
      this.onMouseMove = this.handleMouseMove.bind(this);
      this.onMouseUp = this.handleMouseUp.bind(this);
      this.onBlur = this.handleBlur.bind(this);
    }

    attach() {
      window.addEventListener("keydown", this.onKeyDown);
      window.addEventListener("keyup", this.onKeyUp);
      window.addEventListener("mousemove", this.onMouseMove);
      window.addEventListener("mouseup", this.onMouseUp);
      window.addEventListener("blur", this.onBlur);

      if (this.canvas) {
        this.canvas.addEventListener("mousedown", this.onMouseDown);
      }
    }

    detach() {
      window.removeEventListener("keydown", this.onKeyDown);
      window.removeEventListener("keyup", this.onKeyUp);
      window.removeEventListener("mousemove", this.onMouseMove);
      window.removeEventListener("mouseup", this.onMouseUp);
      window.removeEventListener("blur", this.onBlur);

      if (this.canvas) {
        this.canvas.removeEventListener("mousedown", this.onMouseDown);
      }
    }

    getCanvasPoint(event) {
      if (!this.canvas) {
        return { x: event.clientX, y: event.clientY };
      }

      const rect = this.canvas.getBoundingClientRect();
      const scaleX = rect.width > 0 ? this.canvas.width / rect.width : 1;
      const scaleY = rect.height > 0 ? this.canvas.height / rect.height : 1;

      const x = (event.clientX - rect.left) * scaleX;
      const y = (event.clientY - rect.top) * scaleY;

      return {
        x: Math.max(0, Math.min(this.canvas.width, x)),
        y: Math.max(0, Math.min(this.canvas.height, y))
      };
    }

    handleKeyDown(event) {
      if (this.preventCodes.has(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat && !this.keys.has(event.code)) {
        this.pressed.add(event.code);
      }
      this.keys.add(event.code);
    }

    handleKeyUp(event) {
      this.keys.delete(event.code);
    }

    handleMouseDown(event) {
      if (event.button !== 0) {
        return;
      }
      const pt = this.getCanvasPoint(event);
      this.mouse.x = pt.x;
      this.mouse.y = pt.y;
      this.mouse.startX = pt.x;
      this.mouse.startY = pt.y;
      this.mouse.dx = 0;
      this.mouse.dy = 0;
      this.mouse.down = true;
      this.mouse.dragging = true;
    }

    handleMouseMove(event) {
      const pt = this.getCanvasPoint(event);
      this.mouse.x = pt.x;
      this.mouse.y = pt.y;
      if (this.mouse.down) {
        this.mouse.dragging = true;
        this.mouse.dx = pt.x - this.mouse.startX;
        this.mouse.dy = pt.y - this.mouse.startY;
      }
    }

    handleMouseUp() {
      if (this.mouse.dragging) {
        this.releasedDrag = {
          startX: this.mouse.startX,
          startY: this.mouse.startY,
          endX: this.mouse.x,
          endY: this.mouse.y,
          dx: this.mouse.x - this.mouse.startX,
          dy: this.mouse.y - this.mouse.startY
        };
      }
      this.mouse.down = false;
      this.mouse.dragging = false;
      this.mouse.dx = 0;
      this.mouse.dy = 0;
    }

    consumeMouseRelease() {
      const drag = this.releasedDrag;
      this.releasedDrag = null;
      return drag;
    }

    handleBlur() {
      this.reset();
    }

    reset() {
      this.keys.clear();
      this.pressed.clear();
      this.releasedDrag = null;
      this.mouse.down = false;
      this.mouse.dragging = false;
      this.mouse.startX = 0;
      this.mouse.startY = 0;
      this.mouse.dx = 0;
      this.mouse.dy = 0;
    }

    isDown(code) {
      return this.keys.has(code);
    }

    getArrowAxis() {
      let x = 0;
      let y = 0;
      if (this.isDown("ArrowLeft")) x -= 1;
      if (this.isDown("ArrowRight")) x += 1;
      if (this.isDown("ArrowUp")) y -= 1;
      if (this.isDown("ArrowDown")) y += 1;
      return { x, y };
    }

    consumePress(code) {
      if (this.pressed.has(code)) {
        this.pressed.delete(code);
        return true;
      }
      return false;
    }

    clearPressed() {
      this.pressed.clear();
    }
  }

  GB.InputManager = InputManager;
})();
