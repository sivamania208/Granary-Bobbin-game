(function () {
  "use strict";

  const GB = window.GB || (window.GB = {});

  class InputManager {
    constructor() {
      this.keys = new Set();
      this.pressed = new Set();
      this.onKeyDown = this.handleKeyDown.bind(this);
      this.onKeyUp = this.handleKeyUp.bind(this);
      this.onBlur = this.handleBlur.bind(this);
    }

    attach() {
      window.addEventListener("keydown", this.onKeyDown);
      window.addEventListener("keyup", this.onKeyUp);
      window.addEventListener("blur", this.onBlur);
    }

    detach() {
      window.removeEventListener("keydown", this.onKeyDown);
      window.removeEventListener("keyup", this.onKeyUp);
      window.removeEventListener("blur", this.onBlur);
    }

    handleKeyDown(event) {
      if (!event.repeat && !this.keys.has(event.code)) {
        this.pressed.add(event.code);
      }
      this.keys.add(event.code);
    }

    handleKeyUp(event) {
      this.keys.delete(event.code);
    }

    handleBlur() {
      this.keys.clear();
      this.pressed.clear();
    }

    isDown(code) {
      return this.keys.has(code);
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
