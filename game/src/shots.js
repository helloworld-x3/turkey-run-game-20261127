// Turkey Trot — deterministic screenshot modes. The starter's shots.json
// uses ?shot=start|play|end&seed=1, so this game honors the same contract:
// start shows the title screen, play a mid-run frame with the HUD, the
// farmer, obstacles and pickups, end the caught screen, win the escaped
// screen. In shot mode the simulation is frozen after one rendered frame
// and window.__shotReady is set for the screenshot tool.

function applyShot(w) {
  const p = new URLSearchParams(location.search);
  const shot = p.get('shot');
  if (!shot) return false;
  const seed = Number(p.get('seed') || '1');
  w.rng = mulberry32(seed);
  w.shotMode = true;
  if (shot === 'start') {
    w.state = 'title';
  } else if (shot === 'play') {
    w.state = 'playing';
    w.distance = 342;
    w.score = 1250;
    w.lives = 3;
    w.danger = 45;
    w.best = 1200;
    w.turkey.y = CFG.groundY - 42;
    w.turkey.vy = -3;
    w.turkey.runPhase = 2;
    w.obstacles = [
      { kind: 'fence', x: 520 },
      { kind: 'knife', x: 760, state: 'down', timer: 40 },
      { kind: 'hay', x: 900 },
    ];
    w.pickups = [
      { kind: 'corn', x: 300, y: CFG.groundY - 14 },
      { kind: 'corn', x: 336, y: CFG.groundY - 14 },
      { kind: 'corn', x: 372, y: CFG.groundY - 14 },
      { kind: 'pumpkin', x: 640, y: CFG.groundY - 92 },
    ];
    w.scroll = 3420;
  } else if (shot === 'end') {
    w.state = 'caught';
    w.distance = 512;
    w.score = 860;
    w.lives = 0;
    w.danger = 100;
    w.best = 1200;
    w.scroll = 5120;
  } else if (shot === 'win') {
    w.state = 'escaped';
    w.distance = 1000;
    w.score = 3420;
    w.lives = 2;
    w.danger = 10;
    w.best = 3420;
    w.scroll = 10000;
  }
  return true;
}
