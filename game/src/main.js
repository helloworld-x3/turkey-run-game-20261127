// Turkey Trot — boot and game loop. The loop runs on requestAnimationFrame;
// in screenshot mode it renders exactly one frozen frame and stops.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');

let world = makeWorld(1);
applyShot(world);
Input.init(canvas);

function syncButtons() {
  startBtn.hidden = world.state !== 'title';
  restartBtn.hidden = !(world.state === 'caught' || world.state === 'escaped');
}

startBtn.addEventListener('click', () => {
  AudioSys.ensure();
  world = startRun(world);
  syncButtons();
});

restartBtn.addEventListener('click', () => {
  AudioSys.ensure();
  world = startRun(world);
  syncButtons();
});

function frame() {
  if (Input.muteKey()) {
    AudioSys.ensure();
    const muted = AudioSys.toggleMute();
    world.message = muted ? 'Sound off.' : 'Sound on.';
    world.messageTimer = 60;
  }
  if (world.state === 'title' && Input.confirm()) {
    AudioSys.ensure();
    world = startRun(world);
  } else if (
    (world.state === 'caught' || world.state === 'escaped') &&
    (Input.confirm() || Input.restartKey())
  ) {
    AudioSys.ensure();
    world = startRun(world);
  }
  if (!world.shotMode) update(world);
  render(ctx, world);
  syncButtons();
  Input.endFrame();
  if (world.shotMode) {
    window.__shotReady = true;
    return;
  }
  requestAnimationFrame(frame);
}

syncButtons();
requestAnimationFrame(frame);

// Debug hook for play-testing: window.__game() returns the live world.
window.__game = () => world;
