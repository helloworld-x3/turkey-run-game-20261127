// Turkey Trot — the simulation: states, the turkey, the farmer, obstacles,
// pickups, spawning, collisions and scoring. Drawing lives in render.js;
// this file only moves numbers around.
//
// States: 'title' -> 'playing' -> 'caught' | 'escaped'.
// The farmer never touches the turkey directly: a danger meter (0-100) says
// how close he is. Hits and dawdling raise it; corn, pumpkins and sprinting
// lower it. At 100 he catches the turkey.

function makeWorld(seed) {
  let best = 0;
  try {
    best = Number(window.localStorage.getItem('turkey-trot-best') || 0) || 0;
  } catch (e) {
    best = 0;
  }
  return {
    state: 'title',
    shotMode: false,
    rng: mulberry32(seed || 1),
    time: 0,
    distance: 0,
    score: 0,
    lives: 3,
    danger: 0,
    best,
    speed: CFG.baseSpeed,
    turkey: { y: CFG.groundY, vy: 0, ducking: false, invuln: 0, runPhase: 0 },
    obstacles: [],
    pickups: [],
    spawnTimer: 120,
    scroll: 0,
    message: '',
    messageTimer: 0,
  };
}

function turkeyBox(w) {
  const t = w.turkey;
  const h = t.ducking ? 26 : 44;
  return { x: CFG.turkeyX - 20, y: t.y - h, w: 44, h };
}

function obstacleBox(o) {
  if (o.kind === 'hay') return { x: o.x, y: CFG.groundY - 34, w: 46, h: 34 };
  if (o.kind === 'fence') return { x: o.x, y: CFG.groundY - 52, w: 40, h: 52 };
  if (o.kind === 'oven') return { x: o.x, y: CFG.groundY - 84, w: 70, h: 84 };
  // knife: hanging blade; when down it leaves only a low gap — duck under it.
  if (o.kind === 'knife') {
    if (o.state === 'down') return { x: o.x - 12, y: 68, w: 24, h: CFG.groundY - 34 - 68 };
    return { x: o.x - 12, y: 68, w: 24, h: 44 };
  }
  return { x: o.x, y: 0, w: 0, h: 0 };
}

function saveBest(w) {
  const s = Math.floor(w.score);
  if (s > w.best) {
    w.best = s;
    try {
      window.localStorage.setItem('turkey-trot-best', String(s));
    } catch (e) {
      // storage unavailable; best score lives only for this session.
    }
  }
}

function startRun(w) {
  const best = w.best;
  const fresh = makeWorld(1);
  fresh.best = best;
  fresh.state = 'playing';
  return fresh;
}

function endRun(w, escaped) {
  w.state = escaped ? 'escaped' : 'caught';
  saveBest(w);
  if (escaped) AudioSys.win();
  else AudioSys.lose();
}

function spawnPattern(w) {
  const r = w.rng;
  const d = w.distance;
  const roll = r();
  // Harder obstacles appear as the run goes on; corn keeps showing up.
  if (roll < 0.16) {
    // Corn row on the ground.
    const n = 4 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      w.pickups.push({ kind: 'corn', x: CFG.width + 40 + i * 36, y: CFG.groundY - 14 });
    }
  } else if (roll < 0.22) {
    w.pickups.push({ kind: 'pumpkin', x: CFG.width + 60, y: CFG.groundY - 92 });
  } else if (roll < 0.42) {
    w.obstacles.push({ kind: 'hay', x: CFG.width + 40 });
  } else if (roll < 0.62) {
    w.obstacles.push({ kind: 'fence', x: CFG.width + 40 });
  } else if (roll < 0.78) {
    w.obstacles.push({ kind: 'oven', x: CFG.width + 40 });
  } else if (roll < 0.9) {
    w.obstacles.push({ kind: 'knife', x: CFG.width + 60, state: 'up', timer: 0 });
  } else {
    // Double trouble: a fence with corn behind it.
    w.obstacles.push({ kind: 'fence', x: CFG.width + 40 });
    for (let i = 0; i < 3; i++) {
      w.pickups.push({ kind: 'corn', x: CFG.width + 140 + i * 36, y: CFG.groundY - 14 });
    }
  }
  // Gap until the next pattern, shrinking as the turkey gets further.
  w.spawnTimer = Math.max(70, 150 - d * 0.05) + r() * 70;
}

function update(w) {
  w.time++;
  if (w.state !== 'playing') return;

  const t = w.turkey;
  if (t.invuln > 0) t.invuln--;

  // Speed: base, ramping with distance, sprint and slow modifiers.
  let speed = CFG.baseSpeed + (w.distance / CFG.winDistance) * 1.8;
  if (Input.sprint()) speed += CFG.sprintBonus;
  if (Input.slow()) speed -= CFG.slowPenalty;
  w.speed = clamp(speed, 2.4, 8.2);

  // Turkey vertical physics.
  const onGround = t.y >= CFG.groundY;
  t.ducking = onGround && Input.duck();
  if (onGround && Input.jump()) {
    t.vy = CFG.jumpVel;
    AudioSys.ensure();
    AudioSys.jump();
  }
  t.vy += CFG.gravity;
  t.y += t.vy;
  if (t.y >= CFG.groundY) {
    t.y = CFG.groundY;
    t.vy = 0;
  }
  t.runPhase += w.speed * 0.06;

  // Distance, score, danger.
  const gained = w.speed * CFG.distancePerFrame;
  w.distance += gained;
  w.score += gained * 2;
  w.danger = clamp(w.danger + CFG.dangerDrift + (Input.sprint() ? CFG.dangerSprint : 0), 0, 100);
  w.scroll += w.speed;

  // Spawning.
  w.spawnTimer -= w.speed;
  if (w.spawnTimer <= 0) spawnPattern(w);

  // Knives: drop when the turkey gets close, then rise again.
  for (const o of w.obstacles) {
    o.x -= w.speed;
    if (o.kind === 'knife') {
      if (o.state === 'up' && o.x - CFG.turkeyX < 260) {
        o.state = 'falling';
        o.timer = 22;
      } else if (o.state === 'falling') {
        o.timer--;
        if (o.timer <= 0) {
          o.state = 'down';
          o.timer = 55;
        }
      } else if (o.state === 'down') {
        o.timer--;
        if (o.timer <= 0) o.state = 'up';
      }
    }
  }
  w.obstacles = w.obstacles.filter((o) => o.x > -140);

  for (const p of w.pickups) p.x -= w.speed;
  w.pickups = w.pickups.filter((p) => p.x > -60);

  // Pickups.
  const tb = turkeyBox(w);
  for (const p of w.pickups) {
    if (p.taken) continue;
    const pb = { x: p.x - 16, y: p.y - 16, w: 32, h: 32 };
    if (overlap(tb, pb)) {
      p.taken = true;
      if (p.kind === 'corn') {
        w.score += 10;
        w.danger = clamp(w.danger + CFG.dangerPerCorn, 0, 100);
        w.message = 'Corn! The farmer falls back a little.';
      } else {
        w.score += 25;
        w.danger = clamp(w.danger + CFG.dangerPerPumpkin, 0, 100);
        w.message = 'Pumpkin! +25 and the farmer loses ground.';
      }
      w.messageTimer = 90;
      AudioSys.coin();
    }
  }
  w.pickups = w.pickups.filter((p) => !p.taken);
  if (w.messageTimer > 0) w.messageTimer--;

  // Collisions.
  if (t.invuln <= 0) {
    for (const o of w.obstacles) {
      if (overlap(tb, obstacleBox(o))) {
        w.lives--;
        w.danger = clamp(w.danger + CFG.dangerPerHit, 0, 100);
        t.invuln = CFG.invulnFrames;
        AudioSys.hit();
        w.message = o.kind === 'knife' ? 'Ouch! Duck under the knives.' : 'Ouch! Jump the ' + o.kind + 's.';
        w.messageTimer = 90;
        break;
      }
    }
  }

  // End conditions.
  if (w.distance >= CFG.winDistance) {
    endRun(w, true);
  } else if (w.lives <= 0 || w.danger >= 100) {
    endRun(w, false);
  }
}
