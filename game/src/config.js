// Turkey Trot — shared constants and the seeded random generator.
// The whole game runs on a 960x540 canvas; the ground line sits at y=470
// and the turkey runs in place near x=180 while the farm scrolls past.

const CFG = {
  width: 960,
  height: 540,
  groundY: 470,
  turkeyX: 180,
  gravity: 0.55,
  jumpVel: -11.5,
  baseSpeed: 4.2,
  sprintBonus: 2.2,
  slowPenalty: 1.6,
  winDistance: 1000,
  distancePerFrame: 0.06,
  dangerDrift: 0.03,
  dangerPerHit: 14,
  dangerPerCorn: -4,
  dangerPerPumpkin: -8,
  dangerSprint: -0.08,
  invulnFrames: 75,
};

// Small deterministic PRNG so the screenshot modes are stable.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
