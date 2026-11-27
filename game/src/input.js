// Turkey Trot — keyboard and mouse input. Keys are tracked held-down, and
// `pressed` records the edge (first frame a key goes down) so a jump fires
// once per press. A click on the canvas also queues a jump.

const Input = {
  keys: {},
  pressed: {},
  jumpQueued: false,

  init(canvas) {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (!this.keys[e.key]) this.pressed[e.key] = true;
      this.keys[e.key] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.key] = false;
    });
    canvas.addEventListener('mousedown', () => {
      this.jumpQueued = true;
    });
  },

  down(...names) {
    return names.some((n) => !!this.keys[n]);
  },

  hit(...names) {
    return names.some((n) => !!this.pressed[n]);
  },

  jump() {
    return this.hit('ArrowUp', 'w', 'W', ' ') || this.jumpQueued;
  },

  duck() {
    return this.down('ArrowDown', 's', 'S');
  },

  sprint() {
    return this.down('ArrowRight', 'd', 'D');
  },

  slow() {
    return this.down('ArrowLeft', 'a', 'A');
  },

  confirm() {
    return this.hit('Enter');
  },

  restartKey() {
    return this.hit('r', 'R');
  },

  muteKey() {
    return this.hit('m', 'M');
  },

  endFrame() {
    this.pressed = {};
    this.jumpQueued = false;
  },
};
