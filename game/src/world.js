// Fixed-step flight, terrain collision, relay recovery and a watchable interceptor.
import { BEACON_LAYOUT, FLIGHT, INTERCEPTOR, ISLANDS, LIMIT, RUNWAY } from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';
export const SCREEN_OVER = 'over';

export const EVENT_RECOVERY = 1;
export const EVENT_FIRE = 2;
export const EVENT_HIT = 4;
export const EVENT_DECOY = 8;
export const EVENT_INTERCEPTOR_DOWN = 16;
export const EVENT_STALL = 32;
export const EVENT_WIN = 64;
export const EVENT_CRASH = 128;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

// The drawn islands and the collision surface use this same ellipse test.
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
  const layout = BEACON_LAYOUT.map((beacon) => ({
    ...beacon,
    x: beacon.x + (layoutRandom() - 0.5) * 20,
    y: beacon.y + (layoutRandom() - 0.5) * 8,
    z: beacon.z + (layoutRandom() - 0.5) * 20,
  }));
  const encounterSeed = Math.floor(layoutRandom() * 4294967296);
  let random = createRandom(encounterSeed);
  let shotCooldown = 0;
  let decoyCooldown = 0;
  let fuelWarning = false;
  let stallWarning = false;
  const plane = {};
  const beacons = layout.map((beacon) => ({ ...beacon, collected: false, progress: 0 }));
  const interceptor = {};
  const tracers = [];
  const numbers = [];
  const state = {
    seed, plane, beacons, interceptor, tracers, numbers,
    screen: SCREEN_TITLE, elapsed: 0, timeLeft: LIMIT, beaconIndex: 0,
    score: 0, events: 0, notice: '', noticeTimer: 0, banner: '',
    bannerSub: '', bannerTimer: 0, decoyTime: 0, decoyReady: true,
    landingGrade: '', landingSink: 0, overReason: '', missionComplete: false,
    hitFlash: 0, cameraShake: 0, crosswind: 0,
  };

  function reset() {
    random = createRandom(encounterSeed);
    shotCooldown = 0;
    decoyCooldown = 0;
    fuelWarning = false;
    stallWarning = false;
    Object.assign(plane, {
      x: 0, y: 125, z: 0, speed: 92, heading: 0, pitch: 0, roll: 0,
      throttle: 0.64, vy: 0, fuel: FLIGHT.maxFuel, hull: FLIGHT.maxHull,
      stall: false, crashed: false,
    });
    for (let i = 0; i < beacons.length; i += 1) {
      Object.assign(beacons[i], layout[i], { collected: false, progress: 0 });
    }
    Object.assign(interceptor, {
      x: 70, y: 150, z: 260, hp: INTERCEPTOR.maxHp, active: true, down: false,
      fireTimer: INTERCEPTOR.interval, shots: 0, mode: 'WEAVE',
    });
    tracers.length = 0;
    numbers.length = 0;
    Object.assign(state, {
      screen: SCREEN_TITLE, elapsed: 0, timeLeft: LIMIT, beaconIndex: 0,
      score: 0, events: 0, notice: 'RECOVER THREE STORM RELAYS', noticeTimer: 3,
      banner: '', bannerSub: '', bannerTimer: 0, decoyTime: 0, decoyReady: true,
      landingGrade: '', landingSink: 0, overReason: '', missionComplete: false,
      hitFlash: 0, cameraShake: 0, crosswind: 0,
    });
  }

  function notice(text, duration = 2.2) {
    state.notice = text;
    state.noticeTimer = duration;
  }

  function banner(text, sub, duration = 2.8) {
    state.banner = text;
    state.bannerSub = sub;
    state.bannerTimer = duration;
  }

  function addTracer(x, y, z, tx, ty, tz, friendly) {
    tracers.push({ x, y, z, tx, ty, tz, friendly, life: 0.42, maxLife: 0.42 });
  }

  function addNumber(x, y, z, amount, friendly) {
    numbers.push({ x, y, z, amount, friendly, life: 1.25, maxLife: 1.25 });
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
    banner('RELIEF COMPLETE', 'RUNWAY 27 · NIMBUS VEIL', 10);
  }

  function recoverBeacon(dt, controls) {
    if (state.beaconIndex >= beacons.length) return;
    const beacon = beacons[state.beaconIndex];
    const distance = Math.hypot(plane.x - beacon.x, plane.y - beacon.y, plane.z - beacon.z);
    if (!controls.tractor || distance > 190) {
      beacon.progress = Math.max(0, beacon.progress - dt * 1.8);
      if (controls.tractor && distance > 190) notice('MOVE WITHIN 190 M · HOLD E TO RECOVER', 1.4);
      return;
    }
    beacon.progress = Math.min(1, beacon.progress + dt / 0.7);
    if (beacon.progress < 1) return;
    beacon.collected = true;
    state.beaconIndex += 1;
    state.score += 350;
    plane.fuel = Math.max(0, plane.fuel - 1.5);
    state.events |= EVENT_RECOVERY;
    if (state.beaconIndex === beacons.length) {
      state.missionComplete = true;
      banner('RELAYS SECURED', 'RUNWAY 27 · SPEED ≤100 · SINK ≤18', 4);
    } else {
      banner('RELAY 0' + state.beaconIndex + ' SECURED', 'NEXT STORM SIGNAL AHEAD', 2.5);
    }
  }

  function fire() {
    shotCooldown = 0.3;
    state.events |= EVENT_FIRE;
    const sin = Math.sin(plane.heading);
    const cos = Math.cos(plane.heading);
    const x = plane.x + sin * 14;
    const y = plane.y + 2;
    const z = plane.z + cos * 14;
    const dx = interceptor.x - x;
    const dy = interceptor.y - y;
    const dz = interceptor.z - z;
    const ahead = dx * sin + dz * cos;
    const side = Math.abs(dx * cos - dz * sin);
    const locked = interceptor.active && ahead > 0 && ahead < INTERCEPTOR.range &&
      side < ahead * 0.65 + 32 && Math.abs(dy) < ahead * 0.45 + 32;
    if (!locked) {
      addTracer(x, y, z, x + sin * INTERCEPTOR.range, y + Math.sin(plane.pitch) * 100,
        z + cos * INTERCEPTOR.range, true);
      if (interceptor.active) notice('CENTER THE RAZOR IN THE RETICLE', 1.3);
      return;
    }
    addTracer(x, y, z, interceptor.x, interceptor.y, interceptor.z, true);
    const damage = 25;
    interceptor.hp = Math.max(0, interceptor.hp - damage);
    addNumber(interceptor.x, interceptor.y + 10, interceptor.z, damage, true);
    if (interceptor.hp <= 0) {
      interceptor.active = false;
      interceptor.down = true;
      state.score += 450;
      state.events |= EVENT_INTERCEPTOR_DOWN;
      banner('RAZOR DISABLED', state.missionComplete ? 'PROCEED TO RUNWAY 27' : 'RECOVER THE REMAINING RELAYS', 3.2);
    }
  }

  function releaseDecoy() {
    if (decoyCooldown > 0) { notice('DECOY RECHARGING', 1.3); return; }
    if (plane.fuel < 6) { notice('NOT ENOUGH FUEL FOR DECOY', 1.5); return; }
    if (!interceptor.active) { notice('NO RAZOR THREAT', 1.3); return; }
    plane.fuel -= 6;
    state.decoyTime = 3.2;
    decoyCooldown = 7;
    state.events |= EVENT_DECOY;
    notice('DECOY AWAY · RAZOR AIM DISRUPTED', 2.3);
  }

  function updateInterceptor(dt) {
    if (!interceptor.active) return;
    const sin = Math.sin(plane.heading);
    const cos = Math.cos(plane.heading);
    const sway = Math.sin(state.elapsed * 1.9 + seed) * 30;
    const targetX = plane.x + sin * 205 + cos * (64 + sway);
    const targetZ = plane.z + cos * 205 - sin * (64 + sway);
    const follow = Math.min(1, dt * 2.4);
    interceptor.x += (targetX - interceptor.x) * follow;
    interceptor.y += (plane.y + 20 + Math.sin(state.elapsed * 2.4) * 7 - interceptor.y) * follow;
    interceptor.z += (targetZ - interceptor.z) * follow;
    interceptor.mode = state.decoyTime > 0 ? 'DECOY' : Math.abs(plane.roll) > 0.35 ? 'EVADE' : 'WEAVE';
    interceptor.fireTimer -= dt;
    if (interceptor.fireTimer > 0) return;
    interceptor.fireTimer += INTERCEPTOR.interval;
    interceptor.shots += 1;
    const chance = state.decoyTime > 0 ? 0.04 : (Math.abs(plane.roll) > 0.35 ? 0.1 : 0.2);
    const hit = random() < chance;
    const tx = plane.x + (hit ? 0 : (random() - 0.5) * 76);
    const ty = plane.y + (hit ? 0 : 12 + random() * 20);
    const tz = plane.z + (hit ? 0 : (random() - 0.5) * 44);
    addTracer(interceptor.x, interceptor.y, interceptor.z, tx, ty, tz, false);
    if (hit) {
      const damage = 3 + Math.floor(random() * 4);
      plane.hull = Math.max(0, plane.hull - damage);
      addNumber(plane.x + 8, plane.y + 13, plane.z + 30, damage, false);
      state.events |= EVENT_HIT;
      state.hitFlash = 0.22;
      state.cameraShake = 0.16;
      if (plane.hull <= 0) fail('AIRFRAME LOST TO RAZOR FIRE');
    }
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
    state.decoyTime = Math.max(0, state.decoyTime - dt);
    state.hitFlash = Math.max(0, state.hitFlash - dt);
    state.cameraShake = Math.max(0, state.cameraShake - dt);
  }

  function step(dt, controls) {
    if (state.screen !== SCREEN_PLAY || dt <= 0) return;
    state.events = 0;
    state.elapsed += dt;
    state.timeLeft = Math.max(0, LIMIT - state.elapsed);
    state.crosswind = Math.sin(state.elapsed * 0.37 + seed) * 2.2;
    shotCooldown = Math.max(0, shotCooldown - dt);
    decoyCooldown = Math.max(0, decoyCooldown - dt);
    state.decoyReady = decoyCooldown === 0;
    updateEffects(dt);
    if (state.timeLeft <= 0) { fail('STORM WINDOW CLOSED'); return; }

    if (controls.decoy) releaseDecoy();
    if (controls.fire && shotCooldown <= 0) fire();
    recoverBeacon(dt, controls);
    plane.throttle = plane.fuel > 0 ? clamp(controls.throttle, 0, 1) : 0;
    if (plane.fuel > 0) {
      plane.fuel = Math.max(0, plane.fuel - (0.45 + plane.throttle * 0.75) * dt);
      if (plane.fuel === 0 && !fuelWarning) {
        fuelWarning = true;
        notice('FUEL EXHAUSTED · GLIDE TO RUNWAY 27', 5);
      }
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
    if (stalled && !stallWarning) {
      stallWarning = true;
      state.events |= EVENT_STALL;
      notice('STALL · LOWER THE NOSE AND ADD POWER', 3);
    }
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
    const onRunway = Math.abs(plane.x - RUNWAY.x) <= RUNWAY.width / 2 &&
      plane.z >= RUNWAY.start && plane.z <= RUNWAY.end && ground === RUNWAY.y;
    if (plane.y <= ground + FLIGHT.clearance) {
      const sink = Math.max(0, -plane.vy);
      plane.y = ground + FLIGHT.clearance;
      if (!onRunway) { fail(ground > 0 ? 'IMPACT WITH STORM COAST TERRAIN' : 'DITCHED IN THE CURRENT'); return; }
      if (!state.missionComplete) { fail('RELIEF MANIFEST INCOMPLETE'); return; }
      if (plane.speed > FLIGHT.landingSpeed || sink > FLIGHT.landingSink ||
          Math.abs(plane.roll) > 0.5 || Math.cos(plane.heading) < 0.65) {
        fail('UNSTABLE TOUCHDOWN · SPEED ≤100 · SINK ≤18'); return;
      }
      finish(sink);
      return;
    }
    if (Math.abs(plane.x) > 1150 || plane.z > 3600 || plane.z < -350) {
      fail(state.missionComplete ? 'MISSED RUNWAY 27 · CORRIDOR EXIT' : 'LEFT THE RELIEF CORRIDOR');
      return;
    }
    updateInterceptor(dt);
  }

  reset();
  return { state, reset, step, groundHeightAt };
}
