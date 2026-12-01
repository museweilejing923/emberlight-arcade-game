// Keyboard and mouse state for EMBERLIGHT.
// The beam aims at the mouse the same frame the pointer moves — no
// smoothing, no lag. Arrows / A / D steer at a fixed rate for keyboard
// play. One-shot actions (flare, restart, pause, mute, start) go
// through callbacks so the state machine stays in main.js.

const STEER_RATE = 3.1; // rad/s

export class Input {
  constructor(stage, lamp, hooks) {
    this.stage = stage;
    this.lamp = lamp;
    this.hooks = hooks;
    this.angle = -0.6;
    this.mouseX = lamp.x + 300;
    this.mouseY = lamp.y - 200;
    this.mouseDown = false;
    this.spaceDown = false;
    this.left = false;
    this.right = false;
    this.seenMouse = false;
    this.bind();
  }

  get burning() {
    return this.mouseDown || this.spaceDown;
  }

  bind() {
    const stage = this.stage;
    stage.addEventListener('pointermove', (e) => {
      const p = this.toStage(e);
      this.mouseX = p.x;
      this.mouseY = p.y;
      this.seenMouse = true;
      this.angle = Math.atan2(p.y - this.lamp.y, p.x - this.lamp.x);
    });
    stage.addEventListener('pointerdown', (e) => {
      const p = this.toStage(e);
      this.mouseX = p.x;
      this.mouseY = p.y;
      this.seenMouse = true;
      this.angle = Math.atan2(p.y - this.lamp.y, p.x - this.lamp.x);
      if (e.button === 2) {
        this.hooks.onFlare();
        return;
      }
      this.mouseDown = true;
      this.hooks.onPress();
    });
    window.addEventListener('pointerup', () => {
      this.mouseDown = false;
    });
    stage.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', (e) => {
      if (e.repeat) {
        if (e.code === 'Space') e.preventDefault();
        return;
      }
      switch (e.code) {
        case 'Space':
          e.preventDefault();
          this.spaceDown = true;
          this.hooks.onPress();
          break;
        case 'KeyF':
          this.hooks.onFlare();
          break;
        case 'KeyR':
          this.hooks.onRestart();
          break;
        case 'KeyP':
        case 'Escape':
          this.hooks.onPause();
          break;
        case 'KeyM':
          this.hooks.onMute();
          break;
        case 'Enter':
          this.hooks.onPress();
          break;
        case 'ArrowLeft':
        case 'KeyA':
          this.left = true;
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.right = true;
          break;
        default:
          break;
      }
    });
    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'Space':
          this.spaceDown = false;
          break;
        case 'ArrowLeft':
        case 'KeyA':
          this.left = false;
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.right = false;
          break;
        default:
          break;
      }
    });
  }

  toStage(e) {
    const rect = this.stage.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1280;
    const y = ((e.clientY - rect.top) / rect.height) * 720;
    return { x, y };
  }

  steer(dt) {
    if (this.left) this.angle -= STEER_RATE * dt;
    if (this.right) this.angle += STEER_RATE * dt;
  }

  setAngle(angle) {
    this.angle = angle;
  }
}
