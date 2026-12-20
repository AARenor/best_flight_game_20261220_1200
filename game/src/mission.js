// Beacon contracts, rescue winch, paced rival fire, and runway landing rules.
import { MISSION_SECONDS, RIVAL_CYCLE, RING_Z, RUNWAY, SCREEN } from './config.js';
import { clamp, distance3, seededRandom } from './random.js';

export function addNumber(state, point, text, color = '#f5edd5') {
  state.numbers.push({ x: point.x, y: point.y, z: point.z, text, color, life: 1.35, maxLife: 1.35 });
}
export function addTracer(state, from, to, hostile = true) {
  state.tracers.push({ from: { ...from }, to: { ...to }, life: 0.28, maxLife: 0.28, hostile });
}
function banner(state, title, sub = '') {
  state.banner = title; state.bannerSub = sub; state.bannerTimer = 3.2;
}
function endSortie(state, events, won, reason) {
  state.screen = won ? SCREEN.WIN : SCREEN.OVER;
  state.overReason = reason;
  state.winReason = won ? reason : '';
  state.banner = won ? 'TOUCHDOWN // CONTRACT COMPLETE' : 'SORTIE ENDED';
  state.bannerSub = reason + ' · PRESS R TO FLY AGAIN';
  state.bannerTimer = 99;
  events.push(won ? 'win' : 'crash');
}
export function resetMission(state) {
  const random = seededRandom(state.seed * 17 + state.contractIndex * 101 + 3);
  const contract = state.contract;
  state.elapsed = 0; state.timeLeft = MISSION_SECONDS; state.score = 0;
  state.beacons = 0; state.rescued = false; state.rescueProgress = 0; state.rescueMissed = false;
  state.phase = 'beacons'; state.landingReady = false; state.landingAttempted = false;
  state.landing = null; state.overReason = ''; state.winReason = '';
  state.plane = { x: 0, y: 180, z: 0, speed: 108, heading: 0, roll: 0, pitch: 0, throttle: 0.64, fuel: contract.fuel, hull: 100, payload: 42 };
  state.rings = RING_Z.map((z, index) => ({
    id: index, x: index === 0 ? 0 : (random() - 0.5) * 230,
    y: index === 0 ? 180 : 135 + random() * 115, z, r: 112,
    collected: false, missed: false
  }));
  state.cache = { x: -125, y: 132, z: 885, collected: false };
  state.glider = { x: 80, y: 150, z: 1320 };
  state.rival = { x: 170, y: 220, z: 430, hull: 100, disabled: false, attackTimer: RIVAL_CYCLE, pulseCooldown: 0, active: contract.rival };
  state.numbers = []; state.tracers = []; state.particles = [];
  state.banner = contract.name + ' // ' + contract.code;
  state.bannerSub = contract.brief; state.bannerTimer = 4;
  state.hitFlash = 0; state.cameraShake = 0; state.weather = { wind: contract.wind, cloud: 0.35 + random() * 0.35 };
}
export function updateRival(state, dt, controls, events) {
  const r = state.rival; const p = state.plane;
  if (!r.active || r.disabled || state.screen !== SCREEN.PLAY) return;
  r.attackTimer -= dt; r.pulseCooldown = Math.max(0, r.pulseCooldown - dt);
  r.x = p.x + 155 + Math.sin(state.elapsed * 1.7) * 85;
  r.y = p.y + 42 + Math.cos(state.elapsed * 1.3) * 55;
  r.z = p.z + 300 + Math.sin(state.elapsed * 0.8) * 55;
  if (controls.pulse && r.pulseCooldown <= 0) {
    r.pulseCooldown = 1.15;
    if (Math.abs(p.x - r.x) < 230 && Math.abs(p.y - r.y) < 170) {
      r.hull = Math.max(0, r.hull - 25);
      addNumber(state, r, '-25 DRONE', '#ffc56e'); state.score += 100;
      addTracer(state, { x: p.x, y: p.y, z: p.z + 20 }, r, false); events.push('pulse');
      if (r.hull === 0) { r.disabled = true; state.score += 300; banner(state, 'RIVAL DRONE DISABLED', '+300 // CORRIDOR CLEAR'); }
    } else { addNumber(state, r, 'PULSE // MISS', '#a7c4c5'); events.push('pulse'); }
  }
  if (r.attackTimer <= 0) {
    r.attackTimer += RIVAL_CYCLE;
    if (state.elapsed > 4 && distance3(p, r) < 900) {
      const random = seededRandom(state.seed + Math.floor(state.elapsed * 10) * 19);
      const damage = 4 + Math.floor(random() * 6);
      p.hull = Math.max(0, p.hull - damage); state.hitFlash = 0.22; state.cameraShake = 0.16;
      addNumber(state, { x: p.x + 28, y: p.y + 30, z: p.z + 35 }, '-' + damage + ' HULL', '#ff6f61');
      addTracer(state, r, { x: p.x, y: p.y, z: p.z + 20 }, true); events.push('hit');
      if (p.hull <= 0) endSortie(state, events, false, 'HULL FAILURE // RIVAL FIRE');
    }
  }
}
export function updateMission(state, dt, controls, events) {
  if (state.screen !== SCREEN.PLAY) return;
  const p = state.plane;
  for (const ring of state.rings) {
    if (!ring.collected && !ring.missed && Math.abs(p.z - ring.z) < 58 && Math.hypot(p.x - ring.x, p.y - ring.y) < ring.r) {
      ring.collected = true; state.beacons += 1; state.score += 250;
      addNumber(state, ring, '+250 BEACON', '#8df4df'); events.push('beacon');
      banner(state, 'BEACON ' + String(ring.id + 1).padStart(2, '0') + ' // CLEAN PASS', 'THROTTLE AND TURN DISCIPLINE LOGGED');
    } else if (!ring.collected && !ring.missed && p.z > ring.z + 80) {
      ring.missed = true; banner(state, 'BEACON ' + String(ring.id + 1).padStart(2, '0') + ' // MISSED', 'CORRECT FOR THE NEXT GATE');
    }
  }
  if (!state.cache.collected && distance3(p, state.cache) < 115) {
    state.cache.collected = true; p.fuel = Math.min(100, p.fuel + 28); state.score += 100;
    addNumber(state, state.cache, '+28 FUEL', '#8df4df'); events.push('fuel');
    banner(state, 'RIVER CACHE // FUEL TRANSFER', '+28 FUEL · KEEP THE NOSE LEVEL');
  }
  state.phase = p.z < 1210 ? 'beacons' : !state.rescued && p.z < 1490 ? 'rescue' : 'landing';
  if (state.phase === 'rescue') {
    const near = distance3(p, state.glider) < 270;
    if (near && controls.interact) state.rescueProgress = Math.min(1.4, state.rescueProgress + dt);
    else state.rescueProgress = Math.max(0, state.rescueProgress - dt * 0.65);
    if (state.rescueProgress >= 1.4 && !state.rescued) {
      state.rescued = true; p.payload = 18; state.score += 500; events.push('rescue');
      addNumber(state, state.glider, '+500 RESCUE', '#8df4df');
      banner(state, 'GLIDER SECURED // WINCH COMPLETE', 'PAYLOAD 18 KG · RUNWAY 09 AHEAD');
    }
  } else if (p.z > 1450 && !state.rescued) state.rescueMissed = true;
  if (p.z > RUNWAY.z - 170) {
    state.phase = 'landing'; state.landingReady = true;
    const aligned = Math.abs(p.x - RUNWAY.x) < 125 && p.y < 112 && p.speed < 148 && Math.abs(p.roll) < 0.42;
    if (controls.interact && !state.landingAttempted) {
      state.landingAttempted = true;
      if (aligned) {
        const quality = p.speed < 92 && p.y < 65 ? 'GREASER' : 'FIRM TOUCHDOWN';
        state.landing = { quality, speed: p.speed, altitude: p.y, roll: p.roll };
        state.score += Math.max(100, Math.round(700 - p.speed * 2 + state.beacons * 100));
        endSortie(state, events, true, 'RUNWAY ' + RUNWAY.name + ' // ' + quality);
      } else {
        endSortie(state, events, false, !aligned && p.speed >= 148 ? 'TOUCHDOWN TOO FAST' : 'RUNWAY ALIGNMENT LOST');
      }
    } else if (p.z > RUNWAY.z + 85 && aligned) {
      state.landing = { quality: 'ASSISTED TOUCHDOWN', speed: p.speed, altitude: p.y, roll: p.roll };
      state.score += 400; endSortie(state, events, true, 'RUNWAY ' + RUNWAY.name + ' // ASSISTED TOUCHDOWN');
    } else if (p.z > RUNWAY.z + RUNWAY.length * 0.72) {
      endSortie(state, events, false, 'RUNWAY OVERRUN // E TO LAND');
    }
  }
}
