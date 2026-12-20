// Fixed-step flight, water scooping, fire drops, flare damage and runway grading.
import { FIRE, FIRE_LAYOUT, FLIGHT, ISLANDS, LIMIT, RUNWAY } from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';
export const SCREEN_OVER = 'over';

export const EVENT_DROP = 1;
export const EVENT_CURTAIN = 2;
export const EVENT_DAMAGE = 4;
export const EVENT_STALL = 8;
export const EVENT_WIN = 16;
export const EVENT_CRASH = 32;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

export function groundHeightAt(x, z) {
  for (const island of ISLANDS) {
    const dx = (x - island.x) / island.rx;
    const dz = (z - island.z) / island.rz;
    if (dx * dx + dz * dz <= 1) return island.height;
  }
  return 0;
}

export function gradeLanding(plane, sink) {
  if (plane.hull >= 70 && plane.speed <= 82 && sink <= 8 && Math.abs(plane.roll) <= 0.2) return 'A';
  if (plane.hull >= 45 && plane.speed <= 96 && sink <= 15 && Math.abs(plane.roll) <= 0.35) return 'B';
  return 'C';
}

export function createWorld(seed = 1) {
  const layoutRandom = createRandom(seed);
  const layout = FIRE_LAYOUT.map((fire) => ({
    ...fire,
    x: fire.x + (layoutRandom() - 0.5) * 16,
    y: fire.y + (layoutRandom() - 0.5) * 6,
    z: fire.z + (layoutRandom() - 0.5) * 16,
  }));
  const encounterSeed = Math.floor(layoutRandom() * 4294967296);
  let random = createRandom(encounterSeed);
  let curtainCooldown = 0;
  let fuelWarning = false;
  let stallWarning = false;
  const plane = {};
  const fires = layout.map((fire) => ({ ...fire, collected: false, progress: 0 }));
  const hazard = {};
  const tracers = [];
  const numbers = [];
  const state = {
    seed, plane, fires, hazard, tracers, numbers,
    screen: SCREEN_TITLE, elapsed: 0, timeLeft: LIMIT, fireIndex: 0,
    score: 0, events: 0, notice: '', noticeTimer: 0, banner: '',
    bannerSub: '', bannerTimer: 0, curtainTime: 0, curtainReady: true,
    landingGrade: '', landingSink: 0, overReason: '', missionComplete: false,
    hitFlash: 0, cameraShake: 0, crosswind: 0, scooping: false,
  };

  function reset() {
    random = createRandom(encounterSeed);
    curtainCooldown = 0;
    fuelWarning = false;
    stallWarning = false;
    Object.assign(plane, {
      x: 0, y: 125, z: 0, speed: 92, heading: 0, pitch: 0, roll: 0,
      throttle: 0.64, vy: 0, fuel: FLIGHT.maxFuel, hull: FLIGHT.maxHull,
      water: FLIGHT.maxWater, stall: false, crashed: false,
    });
    for (let i = 0; i < fires.length; i += 1) Object.assign(fires[i], layout[i], { collected: false, progress: 0 });
    Object.assign(hazard, { mode: 'FLARE', distance: 430, flareTimer: FIRE.interval, flares: 0 });
    tracers.length = 0;
    numbers.length = 0;
    Object.assign(state, {
      screen: SCREEN_TITLE, elapsed: 0, timeLeft: LIMIT, fireIndex: 0,
      score: 0, events: 0, notice: 'CONTAIN THREE FIRE FRONTS', noticeTimer: 3,
      banner: '', bannerSub: '', bannerTimer: 0, curtainTime: 0, curtainReady: true,
      landingGrade: '', landingSink: 0, overReason: '', missionComplete: false,
      hitFlash: 0, cameraShake: 0, crosswind: 0, scooping: false,
    });
  }

  function notice(text, duration = 2.2) { state.notice = text; state.noticeTimer = duration; }
  function banner(text, sub, duration = 2.8) {
    state.banner = text; state.bannerSub = sub; state.bannerTimer = duration;
  }
  function addTracer(x, y, z, tx, ty, tz, friendly) {
    tracers.push({ x, y, z, tx, ty, tz, friendly, life: 0.42, maxLife: 0.42 });
  }
  function addNumber(x, y, z, amount, friendly, text = '') {
    numbers.push({ x, y, z, amount, friendly, text, life: 1.25, maxLife: 1.25 });
  }
  function fail(reason) {
    if (state.screen !== SCREEN_PLAY) return;
    plane.crashed = true;
    state.screen = SCREEN_OVER;
    state.overReason = reason;
    state.events |= EVENT_CRASH;
    banner('SORTIE ENDED', reason, 10);
  }
  function finish(sink) {
    state.landingGrade = gradeLanding(plane, sink);
    state.landingSink = sink;
    const gradeBonus = state.landingGrade === 'A' ? 600 : state.landingGrade === 'B' ? 350 : 150;
    state.score += 400 + Math.round(state.timeLeft * 6 + plane.fuel * 3 + plane.hull * 4) + gradeBonus;
    state.screen = SCREEN_WIN;
    state.events |= EVENT_WIN;
    banner('FIRE LINE CONTAINED', 'RUNWAY 27 · FIREBREAK', 10);
  }

  function updateWater(dt, controls) {
    state.scooping = false;
    const overWater = groundHeightAt(plane.x, plane.z) === 0;
    if (overWater && plane.y <= FLIGHT.scoopAltitude && controls.tractor) {
      state.scooping = true;
      plane.water = Math.min(FLIGHT.maxWater, plane.water + dt * 42);
      notice('SCOOPING · ' + Math.round(plane.water) + '% · KEEP WINGS LEVEL', 0.35);
      return;
    }
    if (state.fireIndex >= fires.length) return;
    const fire = fires[state.fireIndex];
    const distance = Math.hypot(plane.x - fire.x, plane.y - fire.y, plane.z - fire.z);
    if (!controls.tractor || distance > FLIGHT.dropRange) {
      fire.progress = Math.max(0, fire.progress - dt * 1.8);
      if (controls.tractor && distance > FLIGHT.dropRange) notice('MOVE WITHIN 190 M · HOLD E TO DROP', 1.4);
      return;
    }
    if (plane.water < FLIGHT.dropCost) {
      fire.progress = Math.max(0, fire.progress - dt * 1.8);
      notice('LOW WATER · SCOOP BELOW 58 M OVER THE RIVER', 1.4);
      return;
    }
    fire.progress = Math.min(1, fire.progress + dt / 0.7);
    if (fire.progress < 1) return;
    fire.collected = true;
    state.fireIndex += 1;
    state.score += 350;
    plane.water = Math.max(0, plane.water - FLIGHT.dropCost);
    state.events |= EVENT_DROP;
    addNumber(fire.x, fire.y + 12, fire.z, FLIGHT.dropCost, true, '−34 WATER');
    if (state.fireIndex === fires.length) {
      state.missionComplete = true;
      banner('FIRE LINE CONTAINED', 'RUNWAY 27 · SPEED ≤100 · SINK ≤18', 4);
    } else {
      banner('FIRE 0' + state.fireIndex + ' CONTAINED', plane.water < FLIGHT.dropCost ? 'SCOOP LOW OVER THE RIVER BEFORE THE NEXT DROP' : 'NEXT FIRE FRONT AHEAD', 2.8);
    }
  }

  function releaseCurtain() {
    if (curtainCooldown > 0) { notice('WATER CURTAIN RECHARGING', 1.3); return; }
    if (plane.water < 8) { notice('NOT ENOUGH WATER FOR CURTAIN', 1.5); return; }
    if (state.missionComplete) { notice('FIRE LINE ALREADY CONTAINED', 1.3); return; }
    plane.water -= 8;
    state.curtainTime = 3.2;
    curtainCooldown = 7;
    state.events |= EVENT_CURTAIN;
    notice('WATER CURTAIN AWAY · FLARE AIM DISRUPTED', 2.3);
  }

  function updateFireHazard(dt) {
    const fire = fires[state.fireIndex];
    if (!fire || fire.collected) { hazard.mode = 'CLEAR'; return; }
    const distance = Math.hypot(plane.x - fire.x, plane.y - fire.y, plane.z - fire.z);
    hazard.distance = distance;
    hazard.mode = state.curtainTime > 0 ? 'CURTAIN' : Math.abs(plane.roll) > 0.35 ? 'BANK EVADE' : 'FLARE';
    if (distance > FIRE.range) { hazard.flareTimer = FIRE.interval; return; }
    hazard.flareTimer -= dt;
    if (hazard.flareTimer > 0) return;
    hazard.flareTimer += FIRE.interval;
    hazard.flares += 1;
    const chance = state.curtainTime > 0 ? 0.03 : Math.abs(plane.roll) > 0.35 ? 0.08 : 0.16;
    const hit = random() < chance;
    const tx = plane.x + (hit ? 0 : (random() - 0.5) * 76);
    const ty = plane.y + (hit ? 0 : 12 + random() * 20);
    const tz = plane.z + (hit ? 0 : (random() - 0.5) * 44);
    addTracer(fire.x, fire.groundY + 20, fire.z, tx, ty, tz, false);
    if (!hit) return;
    const damage = 3 + Math.floor(random() * 4);
    plane.hull = Math.max(0, plane.hull - damage);
    addNumber(plane.x + 8, plane.y + 13, plane.z + 30, damage, false, '−' + damage + ' HULL');
    state.events |= EVENT_DAMAGE;
    state.hitFlash = 0.22;
    state.cameraShake = 0.16;
    if (plane.hull <= 0) fail('AIRFRAME LOST TO FIRE FLARE');
  }

  function updateEffects(dt) {
    for (let i = tracers.length - 1; i >= 0; i -= 1) {
      tracers[i].life -= dt;
      if (tracers[i].life <= 0) tracers.splice(i, 1);
    }
    for (let i = numbers.length - 1; i >= 0; i -= 1) {
      numbers[i].life -= dt;
      numbers[i].y += dt * 9;
      if (numbers[i].life <= 0) numbers.splice(i, 1);
    }
    state.noticeTimer = Math.max(0, state.noticeTimer - dt);
    state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    state.curtainTime = Math.max(0, state.curtainTime - dt);
    state.hitFlash = Math.max(0, state.hitFlash - dt);
    state.cameraShake = Math.max(0, state.cameraShake - dt);
  }

  function step(dt, controls) {
    if (state.screen !== SCREEN_PLAY || dt <= 0) return;
    state.events = 0;
    state.elapsed += dt;
    state.timeLeft = Math.max(0, LIMIT - state.elapsed);
    state.crosswind = Math.sin(state.elapsed * 0.37 + seed) * 2.2;
    curtainCooldown = Math.max(0, curtainCooldown - dt);
    state.curtainReady = curtainCooldown === 0;
    updateEffects(dt);
    if (state.timeLeft <= 0) { fail('FIRE WINDOW CLOSED'); return; }
    if (controls.curtain) releaseCurtain();
    updateWater(dt, controls);
    plane.throttle = plane.fuel > 0 ? clamp(controls.throttle, 0, 1) : 0;
    if (plane.fuel > 0) {
      plane.fuel = Math.max(0, plane.fuel - (0.45 + plane.throttle * 0.75) * dt);
      if (plane.fuel === 0 && !fuelWarning) { fuelWarning = true; notice('FUEL EXHAUSTED · GLIDE TO RUNWAY 27', 5); }
    }
    const pitchInput = clamp(controls.pitch, -1, 1);
    const rollInput = clamp(controls.roll, -1, 1);
    plane.pitch += (pitchInput * 0.3 - plane.pitch) * Math.min(1, dt * 3.4);
    plane.roll += (rollInput * 0.64 - plane.roll) * Math.min(1, dt * 4);
    const thrust = plane.throttle * 30;
    const drag = 0.0015 * plane.speed * plane.speed + Math.abs(plane.roll) * 2;
    plane.speed = clamp(plane.speed + (thrust - drag - Math.sin(plane.pitch) * 8) * dt, 0, FLIGHT.maxSpeed);
    plane.heading = wrap(plane.heading + Math.sin(plane.roll) * 0.68 * clamp(plane.speed / 85, 0.22, 1) * dt);
    const stalled = plane.speed < FLIGHT.stallSpeed;
    if (stalled && !stallWarning) { stallWarning = true; state.events |= EVENT_STALL; notice('STALL · LOWER THE NOSE AND ADD POWER', 3); }
    if (!stalled) stallWarning = false;
    plane.stall = stalled;
    const deficit = clamp((FLIGHT.stallSpeed + 5 - plane.speed) / (FLIGHT.stallSpeed + 5), 0, 1);
    const targetVy = Math.sin(plane.pitch) * plane.speed * 0.65 - Math.abs(plane.roll) * 1.8 - deficit * 22;
    plane.vy += (targetVy - plane.vy) * Math.min(1, dt * 2.9);
    const horizontalSpeed = plane.speed * Math.cos(plane.pitch);
    plane.x += (Math.sin(plane.heading) * horizontalSpeed + state.crosswind) * dt;
    plane.z += Math.cos(plane.heading) * horizontalSpeed * dt;
    plane.y += plane.vy * dt;
    if (plane.y > 380) { plane.y = 380; plane.vy = Math.min(0, plane.vy); }
    const ground = groundHeightAt(plane.x, plane.z);
    const onRunway = Math.abs(plane.x - RUNWAY.x) <= RUNWAY.width / 2 && plane.z >= RUNWAY.start && plane.z <= RUNWAY.end && ground === RUNWAY.y;
    if (plane.y <= ground + FLIGHT.clearance) {
      const sink = Math.max(0, -plane.vy);
      if (ground === 0 && controls.tractor && plane.speed <= 115 && Math.abs(plane.roll) <= 0.35) {
        plane.y = 8; plane.vy = 0; state.scooping = true; updateFireHazard(dt); return;
      }
      plane.y = ground + FLIGHT.clearance;
      if (!onRunway) { fail(ground > 0 ? 'IMPACT WITH CANYON TERRAIN' : 'DITCHED IN THE RIVER'); return; }
      if (!state.missionComplete) { fail('FIRE MANIFEST INCOMPLETE'); return; }
      if (plane.speed > FLIGHT.landingSpeed || sink > FLIGHT.landingSink || Math.abs(plane.roll) > 0.5 || Math.cos(plane.heading) < 0.65) {
        fail('UNSTABLE TOUCHDOWN · SPEED ≤100 · SINK ≤18'); return;
      }
      finish(sink);
      return;
    }
    if (Math.abs(plane.x) > 1150 || plane.z > 3600 || plane.z < -350) {
      fail(state.missionComplete ? 'MISSED RUNWAY 27 · CORRIDOR EXIT' : 'LEFT THE FIRE CORRIDOR'); return;
    }
    updateFireHazard(dt);
  }

  reset();
  return { state, reset, step, groundHeightAt };
}
