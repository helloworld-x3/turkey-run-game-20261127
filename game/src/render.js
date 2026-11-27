// Turkey Trot — all canvas drawing: the farm, the turkey, the farmer, the
// obstacles, the HUD and the title / end screens. Everything is drawn in
// code; the game loads no images.

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function circle(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function drawSky(c, w) {
  const g = c.createLinearGradient(0, 0, 0, CFG.groundY);
  g.addColorStop(0, '#8ec9e8');
  g.addColorStop(1, '#d8f0fa');
  c.fillStyle = g;
  c.fillRect(0, 0, CFG.width, CFG.groundY);
  // Sun, clear of the HUD bar.
  c.fillStyle = '#ffd94d';
  circle(c, 880, 130, 34);
  c.fillStyle = '#ffe98a';
  circle(c, 880, 130, 26);
  // Clouds drift with time.
  c.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 320 + w.time * 0.25) % 1150) - 100;
    const cy = 50 + i * 38;
    circle(c, cx, cy, 22);
    circle(c, cx + 24, cy + 4, 18);
    circle(c, cx - 24, cy + 5, 16);
  }
  // Hills.
  c.fillStyle = '#7fb069';
  c.beginPath();
  c.moveTo(0, CFG.groundY);
  for (let x = 0; x <= CFG.width; x += 16) {
    const sx = x + w.scroll * 0.3;
    c.lineTo(x, CFG.groundY - 40 - Math.sin(sx * 0.006) * 22 - Math.sin(sx * 0.013) * 10);
  }
  c.lineTo(CFG.width, CFG.groundY);
  c.closePath();
  c.fill();
  // Barn on the horizon.
  const bx = 700 - (w.scroll * 0.3 % 1600);
  c.fillStyle = '#a63d2f';
  c.fillRect(bx, CFG.groundY - 92, 110, 92);
  c.beginPath();
  c.moveTo(bx - 8, CFG.groundY - 92);
  c.lineTo(bx + 55, CFG.groundY - 128);
  c.lineTo(bx + 118, CFG.groundY - 92);
  c.closePath();
  c.fillStyle = '#7e2c21';
  c.fill();
  c.fillStyle = '#f5efe4';
  c.fillRect(bx + 42, CFG.groundY - 52, 26, 52);
}

function drawGround(c, w) {
  // Dirt.
  c.fillStyle = '#9c6b3f';
  c.fillRect(0, CFG.groundY, CFG.width, CFG.height - CFG.groundY);
  c.fillStyle = '#8a5c33';
  for (let i = 0; i < 24; i++) {
    const x = ((i * 173 + w.scroll) % 1000) - 20;
    c.fillRect(x, CFG.groundY + 24 + (i % 3) * 16, 14, 4);
  }
  // Grass strip.
  c.fillStyle = '#5da24a';
  c.fillRect(0, CFG.groundY, CFG.width, 10);
  c.fillStyle = '#4c8a3d';
  for (let x = -((w.scroll * 1) % 48); x < CFG.width; x += 48) {
    c.beginPath();
    c.moveTo(x, CFG.groundY + 10);
    c.lineTo(x + 6, CFG.groundY - 4);
    c.lineTo(x + 12, CFG.groundY + 10);
    c.closePath();
    c.fill();
  }
  // Fence posts scrolling past.
  c.fillStyle = '#8a5a33';
  for (let x = -((w.scroll) % 120); x < CFG.width; x += 120) {
    c.fillRect(x, CFG.groundY - 34, 8, 34);
  }
  c.fillRect(0, CFG.groundY - 30, CFG.width, 5);
  c.fillRect(0, CFG.groundY - 16, CFG.width, 4);
  // Forest gate in the last 100 meters.
  if (w.distance > 900) {
    const gx = CFG.width + 120 - (w.distance - 900) * 12;
    c.fillStyle = '#5d4326';
    c.fillRect(gx, CFG.groundY - 150, 14, 150);
    c.fillRect(gx + 130, CFG.groundY - 150, 14, 150);
    c.fillRect(gx - 10, CFG.groundY - 164, 164, 16);
    c.fillStyle = '#2f6b2f';
    circle(c, gx - 20, CFG.groundY - 120, 40);
    circle(c, gx + 164, CFG.groundY - 120, 40);
    c.fillStyle = '#f5efe4';
    c.font = 'bold 15px sans-serif';
    c.textAlign = 'center';
    c.fillText('FOREST', gx + 72, CFG.groundY - 140);
    c.textAlign = 'left';
  }
}

function drawTurkey(c, w) {
  const t = w.turkey;
  const x = CFG.turkeyX;
  const y = t.y;
  const duck = t.ducking;
  const air = y < CFG.groundY;
  // Blink while invulnerable.
  if (t.invuln > 0 && Math.floor(w.time / 6) % 2 === 0) return;
  const legSwing = air ? 0.4 : Math.sin(t.runPhase) * 7;
  // Legs.
  c.strokeStyle = '#e8a13a';
  c.lineWidth = 4;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 6, y - 14);
  c.lineTo(x - 6 + legSwing, y);
  c.moveTo(x + 6, y - 14);
  c.lineTo(x + 6 - legSwing, y);
  c.stroke();
  // Tail fan.
  c.fillStyle = '#a06b35';
  for (let i = -2; i <= 2; i++) {
    c.save();
    c.translate(x - 22, y - 26);
    c.rotate(-0.5 + i * 0.32);
    c.beginPath();
    c.ellipse(0, -18, 7, 20, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.fillStyle = '#d9a441';
  for (let i = -2; i <= 2; i++) {
    c.save();
    c.translate(x - 22, y - 26);
    c.rotate(-0.5 + i * 0.32);
    c.beginPath();
    c.ellipse(0, -34, 5, 7, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  // Body.
  c.fillStyle = '#8b5a2b';
  c.beginPath();
  c.ellipse(x, y - (duck ? 14 : 24), 26, duck ? 13 : 20, 0, 0, Math.PI * 2);
  c.fill();
  // Wing.
  c.fillStyle = '#6e4520';
  c.beginPath();
  c.ellipse(x - 2, y - (duck ? 14 : 22), 14, 9, air ? -0.5 : -0.15 + Math.sin(t.runPhase) * 0.08, 0, Math.PI * 2);
  c.fill();
  // Head.
  const hx = x + (duck ? 16 : 20);
  const hy = y - (duck ? 26 : 44);
  c.fillStyle = '#c96f5a';
  circle(c, hx, hy, 11);
  // Beak.
  c.fillStyle = '#e8a13a';
  c.beginPath();
  c.moveTo(hx + 8, hy - 3);
  c.lineTo(hx + 20, hy + 1);
  c.lineTo(hx + 8, hy + 5);
  c.closePath();
  c.fill();
  // Wattle.
  c.fillStyle = '#d92b2b';
  c.beginPath();
  c.ellipse(hx + 10, hy + 9, 4, 7, 0.3, 0, Math.PI * 2);
  c.fill();
  // Eye.
  c.fillStyle = '#1a1a1a';
  circle(c, hx + 4, hy - 3, 2);
  // Sweat drop when the farmer is closing in.
  if (w.danger > 70 && w.state === 'playing') {
    c.fillStyle = '#4aa3df';
    c.beginPath();
    c.moveTo(hx + 16, hy - 18);
    c.quadraticCurveTo(hx + 22, hy - 8, hx + 16, hy - 4);
    c.quadraticCurveTo(hx + 10, hy - 8, hx + 16, hy - 18);
    c.fill();
  }
}

function drawFarmer(c, w) {
  const fx = -90 + w.danger * 2.3;
  if (fx < -70) return;
  const y = CFG.groundY;
  const ph = w.time * 0.35;
  const swing = Math.sin(ph) * 8;
  // Legs.
  c.strokeStyle = '#2e5fa3';
  c.lineWidth = 7;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(fx - 4, y - 34);
  c.lineTo(fx - 4 + swing, y);
  c.moveTo(fx + 6, y - 34);
  c.lineTo(fx + 6 - swing, y);
  c.stroke();
  // Overalls.
  c.fillStyle = '#2e5fa3';
  c.fillRect(fx - 14, y - 62, 28, 32);
  // Shirt.
  c.fillStyle = '#c0392b';
  c.fillRect(fx - 14, y - 76, 28, 16);
  // Arm reaching forward.
  c.strokeStyle = '#c0392b';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(fx + 10, y - 70);
  c.lineTo(fx + 26, y - 56);
  c.stroke();
  // Head + straw hat.
  c.fillStyle = '#e8b98a';
  circle(c, fx, y - 84, 11);
  c.fillStyle = '#d9b96a';
  c.beginPath();
  c.ellipse(fx, y - 92, 20, 5, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.arc(fx, y - 92, 10, Math.PI, 0);
  c.fill();
  // Pitchfork.
  c.strokeStyle = '#8a6d3b';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(fx + 22, y - 58);
  c.lineTo(fx + 40, y - 96);
  c.stroke();
  c.beginPath();
  c.moveTo(fx + 40, y - 96);
  c.lineTo(fx + 34, y - 108);
  c.moveTo(fx + 40, y - 96);
  c.lineTo(fx + 40, y - 110);
  c.moveTo(fx + 40, y - 96);
  c.lineTo(fx + 46, y - 108);
  c.stroke();
}

function drawObstacle(c, o) {
  const g = CFG.groundY;
  if (o.kind === 'hay') {
    c.fillStyle = '#e3b93e';
    c.beginPath();
    c.arc(o.x + 23, g - 17, 18, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#c89a2a';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(o.x + 23, g - 17, 12, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(o.x + 8, g - 26);
    c.lineTo(o.x + 38, g - 8);
    c.moveTo(o.x + 8, g - 8);
    c.lineTo(o.x + 38, g - 26);
    c.stroke();
  } else if (o.kind === 'fence') {
    c.fillStyle = '#8a5a33';
    c.fillRect(o.x, g - 52, 8, 52);
    c.fillRect(o.x + 32, g - 52, 8, 52);
    c.fillRect(o.x - 2, g - 48, 44, 6);
    c.fillRect(o.x - 2, g - 26, 44, 6);
  } else if (o.kind === 'oven') {
    c.fillStyle = '#6b7280';
    rr(c, o.x, g - 84, 70, 84, 6);
    c.fill();
    c.fillStyle = '#374151';
    rr(c, o.x + 10, g - 70, 50, 46, 4);
    c.fill();
    c.fillStyle = '#f59e0b';
    rr(c, o.x + 18, g - 62, 34, 22, 3);
    c.fill();
    c.fillStyle = '#f5efe4';
    for (let i = 0; i < 3; i++) circle(c, o.x + 18 + i * 17, g - 12, 3);
    c.fillStyle = '#d92b2b';
    c.font = 'bold 11px sans-serif';
    c.textAlign = 'center';
    c.fillText('HOT', o.x + 35, g - 76);
    c.textAlign = 'left';
  } else if (o.kind === 'knife') {
    const down = o.state === 'down';
    const falling = o.state === 'falling';
    // Rope from the top, handle just below the HUD bar.
    c.strokeStyle = '#5d4326';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(o.x, 0);
    c.lineTo(o.x, 70);
    c.stroke();
    // Handle.
    c.fillStyle = '#3f2d20';
    rr(c, o.x - 7, 68, 14, 26, 4);
    c.fill();
    // Blade: hangs short when up, drops low when down.
    const tipY = down ? CFG.groundY - 34 : falling ? 150 : 112;
    c.fillStyle = '#c9d1d9';
    c.beginPath();
    c.moveTo(o.x - 11, 94);
    c.lineTo(o.x + 11, 94);
    c.lineTo(o.x, tipY);
    c.closePath();
    c.fill();
    c.strokeStyle = '#8b98a5';
    c.lineWidth = 1.5;
    c.stroke();
    c.strokeStyle = '#ffffff';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(o.x - 5, 100);
    c.lineTo(o.x - 2, tipY - 16);
    c.stroke();
    if (!down) {
      c.fillStyle = '#d92b2b';
      c.font = 'bold 14px sans-serif';
      c.textAlign = 'center';
      c.fillText('!', o.x, 170);
      c.textAlign = 'left';
    }
  }
}

function drawPickup(c, p) {
  if (p.kind === 'corn') {
    c.fillStyle = '#5da24a';
    c.beginPath();
    c.ellipse(p.x, p.y + 4, 6, 12, -0.4, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(p.x, p.y + 4, 6, 12, 0.4, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffd94d';
    c.beginPath();
    c.ellipse(p.x, p.y, 8, 13, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#e0a92e';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(p.x - 4, p.y - 8);
    c.lineTo(p.x - 4, p.y + 8);
    c.moveTo(p.x + 4, p.y - 8);
    c.lineTo(p.x + 4, p.y + 8);
    c.stroke();
  } else {
    c.fillStyle = '#e8701f';
    c.beginPath();
    c.ellipse(p.x, p.y, 16, 13, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#c85a12';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(p.x - 6, p.y, 6, 12, 0, 0, Math.PI * 2);
    c.ellipse(p.x + 6, p.y, 6, 12, 0, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = '#4c8a3d';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(p.x, p.y - 12);
    c.lineTo(p.x + 3, p.y - 18);
    c.stroke();
  }
}

function drawHUD(c, w) {
  c.fillStyle = 'rgba(16,24,40,0.82)';
  rr(c, 12, 12, CFG.width - 24, 56, 10);
  c.fill();
  c.fillStyle = '#ffffff';
  c.font = 'bold 20px sans-serif';
  c.textAlign = 'left';
  c.fillText('SCORE ' + Math.floor(w.score), 28, 36);
  c.font = '13px sans-serif';
  c.fillStyle = '#c7cdd8';
  c.fillText('BEST ' + w.best, 28, 56);
  // Distance progress.
  const px = 300;
  const pw = 320;
  c.fillStyle = '#ffffff';
  c.font = 'bold 16px sans-serif';
  c.textAlign = 'center';
  c.fillText(Math.floor(w.distance) + ' m / ' + CFG.winDistance + ' m', px + pw / 2, 34);
  c.fillStyle = '#3c4450';
  rr(c, px, 42, pw, 10, 5);
  c.fill();
  c.fillStyle = '#5da24a';
  rr(c, px, 42, pw * clamp(w.distance / CFG.winDistance, 0, 1), 10, 5);
  c.fill();
  // Hearts.
  c.font = '22px sans-serif';
  c.textAlign = 'left';
  for (let i = 0; i < 3; i++) {
    c.fillStyle = i < w.lives ? '#e5484d' : '#4a5568';
    c.fillText('♥', 660 + i * 28, 40);
  }
  // Farmer danger bar.
  c.fillStyle = '#c7cdd8';
  c.font = 'bold 12px sans-serif';
  c.fillText('FARMER', 752, 30);
  c.fillStyle = '#3c4450';
  rr(c, 752, 38, 170, 12, 6);
  c.fill();
  c.fillStyle = w.danger > 70 ? '#e5484d' : '#f5a623';
  rr(c, 752, 38, 170 * clamp(w.danger / 100, 0, 1), 12, 6);
  c.fill();
  if (AudioSys.muted) {
    c.fillStyle = '#c7cdd8';
    c.font = '12px sans-serif';
    c.fillText('MUTED', 752, 62);
  }
  // Toast message.
  if (w.messageTimer > 0) {
    c.fillStyle = 'rgba(16,24,40,0.75)';
    c.font = '15px sans-serif';
    const tw = c.measureText(w.message).width + 28;
    rr(c, (CFG.width - tw) / 2, 80, tw, 30, 15);
    c.fill();
    c.fillStyle = '#ffffff';
    c.textAlign = 'center';
    c.fillText(w.message, CFG.width / 2, 100);
    c.textAlign = 'left';
  }
}

function panel(c, title, lines, accent) {
  c.fillStyle = 'rgba(20,16,10,0.55)';
  c.fillRect(0, 0, CFG.width, CFG.height);
  c.fillStyle = '#fdf8ec';
  rr(c, 180, 84, 600, 300, 16);
  c.fill();
  c.strokeStyle = accent;
  c.lineWidth = 4;
  rr(c, 180, 84, 600, 300, 16);
  c.stroke();
  // Hand-ruled inner border, slightly uneven on purpose.
  c.strokeStyle = accent;
  c.lineWidth = 1.5;
  c.setLineDash([7, 5]);
  rr(c, 188, 92, 584, 284, 12);
  c.stroke();
  c.setLineDash([]);
  c.fillStyle = accent;
  c.font = 'bold 44px Georgia, "Times New Roman", serif';
  c.textAlign = 'center';
  c.save();
  c.translate(CFG.width / 2, 150);
  c.rotate(-0.015);
  c.fillText(title, 0, 0);
  c.restore();
  c.fillStyle = '#333a44';
  c.font = '17px Georgia, "Times New Roman", serif';
  lines.forEach((ln, i) => c.fillText(ln, CFG.width / 2, 196 + i * 30));
  c.textAlign = 'left';
}

function render(c, w) {
  c.clearRect(0, 0, CFG.width, CFG.height);
  drawSky(c, w);
  drawGround(c, w);
  for (const p of w.pickups) drawPickup(c, p);
  for (const o of w.obstacles) drawObstacle(c, o);
  drawFarmer(c, w);
  if (w.state !== 'title') drawTurkey(c, w);
  if (w.state === 'playing' || w.state === 'caught' || w.state === 'escaped') {
    drawHUD(c, w);
  }
  if (w.state === 'title') {
    drawTurkey(c, { ...w, turkey: { ...w.turkey, y: CFG.groundY, vy: 0, ducking: false, invuln: 0, runPhase: w.time * 0.06 } });
    // The turkey has something to say.
    c.fillStyle = '#ffffff';
    rr(c, 246, 392, 96, 34, 16);
    c.fill();
    c.strokeStyle = '#333a44';
    c.lineWidth = 2;
    rr(c, 246, 392, 96, 34, 16);
    c.stroke();
    c.beginPath();
    c.moveTo(258, 424);
    c.lineTo(250, 438);
    c.lineTo(272, 426);
    c.closePath();
    c.fillStyle = '#ffffff';
    c.fill();
    c.fillStyle = '#c81e1e';
    c.font = 'bold 15px Georgia, "Times New Roman", serif';
    c.textAlign = 'center';
    c.fillText('GOBBLE!', 294, 414);
    c.textAlign = 'left';
    panel(c, 'TURKEY TROT', [
      'Thanksgiving dinner is tonight — and you are the main course.',
      'Run ' + CFG.winDistance + ' meters to the forest gate. Jump the hay,',
      'fences and ovens. Duck under the carving knives. Grab corn',
      'and pumpkins to shake the farmer off your tail.',
      'Best escape: ' + w.best + ' points',
    ], '#c81e1e');
  } else if (w.state === 'caught') {
    panel(c, 'CAUGHT!', [
      'The farmer got you at ' + Math.floor(w.distance) + ' meters.',
      'Score: ' + Math.floor(w.score) + '   ·   Best: ' + w.best,
      'The oven was already warm. Run again?',
    ], '#c81e1e');
  } else if (w.state === 'escaped') {
    panel(c, 'ESCAPED!', [
      'You made it to the forest — no Thanksgiving dinner for you!',
      'Score: ' + Math.floor(w.score) + '   ·   Best: ' + w.best,
      'The farmer is still looking. Run again for a better score?',
    ], '#137a3a');
  }
}
