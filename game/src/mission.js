// Beacon charging, paced rival fire, and runway landing rules.
import { RING_Z, RUNWAY, SCREEN } from './config.js';
import { clamp, distance3, seededRandom } from './random.js';

export function createMission(seed) {
  const random = seededRandom(seed * 17 + 91);
  return {
    rings: RING_Z.map((z, index) => ({
      id: index, x: (random() - 0.5) * 190, y: 125 + random() * 55, z,
      radius: 92, progress: 0, dwell: 0, collected: false
    })),
    rival: {
      x: 170 + random() * 100, y: 185, z: 650, baseX: 220,
      hull: 100, disabled: false, attackTimer: 0, pulseCooldown: 0
    }
  };
}
export function resetMission(state) {
  const mission = createMission(state.seed);
  state.rings = mission.rings;
  state.rival = mission.rival;
}
function collectRing(state, ring, events) {
  ring.collected = true;
  ring.progress = 1;
  state.score += 500;
  state.banner = 'BEACON ' + String(ring.id + 1).padStart(2, '0') + ' // ONLINE';
  state.bannerSub = 'SOLAR SAIL RECHARGED · ' + state.rings.filter((item) => item.collected).length + ' / 3';
  state.bannerTimer = 3.2;
  state.numbers.push({ x: ring.x, y: ring.y + 35, z: ring.z, text: '+500', life: 1.5, maxLife: 1.5, color: '#8df4df' });
  events.push('beacon');
  if (state.rings.every((item) => item.collected)) {
    state.missionComplete = true;
    state.banner = 'CORRIDOR OPEN // LAND ON RUNWAY 09';
    state.bannerSub = 'DESCEND · REDUCE THROTTLE · PRESS E AT THE THRESHOLD';
    state.bannerTimer = 6;
    events.push('corridor');
  }
}
function rivalAttack(state, events) {
  const p = state.plane;
  const r = state.rival;
  const damage = 4 + Math.floor(state.elapsed / 24) % 4;
  p.hull = Math.max(0, p.hull - damage);
  state.hitFlash = 0.22;
  state.cameraShake = 0.16;
  state.tracers.push({ from: { x: r.x, y: r.y, z: r.z }, to: { x: p.x, y: p.y, z: p.z + 25 }, life: 0.32, maxLife: 0.32, hostile: true });
  state.numbers.push({ x: p.x + 30, y: p.y + 28, z: p.z + 40, text: '-' + damage + ' HULL', life: 1.25, maxLife: 1.25, color: '#ff6f61' });
  events.push('damage');
}
function updateRival(state, dt, controls, events) {
  const p = state.plane;
  const r = state.rival;
  r.pulseCooldown = Math.max(0, r.pulseCooldown - dt);
  if (r.disabled) return;
  r.x = r.baseX + Math.sin(state.elapsed * 0.72) * 95;
  r.y = 175 + Math.sin(state.elapsed * 0.43) * 24;
  const range = distance3(p, r);
  if (controls.pulse && r.pulseCooldown <= 0 && range < 360) {
    r.pulseCooldown = 0.7;
    r.hull = Math.max(0, r.hull - 20);
    state.tracers.push({ from: { x: p.x, y: p.y, z: p.z + 20 }, to: { x: r.x, y: r.y, z: r.z }, life: 0.28, maxLife: 0.28, hostile: false });
    state.numbers.push({ x: r.x, y: r.y + 30, z: r.z, text: '-20 DRONE', life: 1.1, maxLife: 1.1, color: '#ffc56e' });
    events.push('pulse');
    if (r.hull <= 0) {
      r.disabled = true;
      state.score += 300;
      state.banner = 'RIVAL DRONE // DISABLED';
      state.bannerSub = '+300 · THE CORRIDOR IS YOURS';
      state.bannerTimer = 3;
      events.push('disable');
    }
  }
  if (range < 560 && p.z < r.z + 120) {
    r.attackTimer += dt;
    if (r.attackTimer >= 0.7) {
      r.attackTimer -= 0.7;
      rivalAttack(state, events);
    }
  } else r.attackTimer = Math.min(r.attackTimer, 0.69);
}
export function landingGrade(state) {
  const p = state.plane;
  if (p.speed < 82 && p.y < RUNWAY.y + 65) return 'A';
  if (p.speed < 110 && p.y < RUNWAY.y + 110) return 'B';
  return 'C';
}
function finishLanding(state, events, automatic = false) {
  state.screen = SCREEN.WIN;
  state.landingGrade = automatic ? 'C' : landingGrade(state);
  state.score += state.landingGrade === 'A' ? 1200 : state.landingGrade === 'B' ? 800 : 400;
  state.banner = 'TOUCHDOWN // CORRIDOR COMPLETE';
  state.bannerSub = 'RUNWAY 09 · GRADE ' + state.landingGrade + ' · ' + state.score + ' PTS';
  state.bannerTimer = 99;
  events.push('win');
}
export function updateMission(state, dt, controls, events) {
  const p = state.plane;
  for (const ring of state.rings) {
    if (ring.collected) continue;
    const near = Math.abs(p.z - ring.z) < 112 && Math.hypot(p.x - ring.x, p.y - ring.y) < ring.radius + 48;
    if (near) {
      ring.dwell += dt * (controls.interact ? 3.2 : 1);
      ring.progress = clamp(ring.dwell / 0.55, 0, 1);
      if (ring.progress >= 1) collectRing(state, ring, events);
    } else {
      ring.dwell = Math.max(0, ring.dwell - dt * 1.7);
      ring.progress = clamp(ring.dwell / 0.55, 0, 1);
    }
  }
  updateRival(state, dt, controls, events);
  if (state.missionComplete && p.z > RUNWAY.z - 180) {
    state.landingReady = true;
    if (controls.interact && p.y < RUNWAY.y + 130 && p.speed < 132) finishLanding(state, events);
    else if (p.z > RUNWAY.z + RUNWAY.length * 0.58) finishLanding(state, events, true);
  }
  if (!state.missionComplete && p.z > RUNWAY.z + 360) {
    state.screen = SCREEN.OVER;
    state.overReason = 'RESCUE CORRIDOR MISSED';
    events.push('crash');
  }
}
