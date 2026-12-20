// Fixed-step flight simulation and all mutable sortie state.
import { MISSION_SECONDS, RUNWAY, SCREEN, STEP } from './config.js';
import { approach, clamp } from './random.js';
import { createTerrain } from './terrain.js';
import { resetMission, updateMission } from './mission.js';

export function createWorld(seed) {
  const state = { seed: Number(seed) || 1, terrain: createTerrain(Number(seed) || 1) };
  resetWorld(state);
  return {
    state,
    reset: () => resetWorld(state),
    step: (dt, controls) => stepWorld(state, dt, controls)
  };
}
export function resetWorld(state) {
  state.screen = SCREEN.TITLE;
  state.plane = { x: 0, y: 138, z: 0, speed: 82, throttle: 0.62, fuel: 100, hull: 100, sail: 100, heading: 0, roll: 0, pitch: 0 };
  state.elapsed = 0;
  state.timeLeft = MISSION_SECONDS;
  state.score = 0;
  state.missionComplete = false;
  state.landingReady = false;
  state.landingGrade = '';
  state.overReason = '';
  state.banner = 'THREE BEACONS. ONE RUNWAY.';
  state.bannerSub = 'FLY THROUGH THE RINGS · HOLD E TO CHARGE · LAND ON 09';
  state.bannerTimer = 5;
  state.hitFlash = 0;
  state.cameraShake = 0;
  state.cameraMode = 0;
  state.numbers = [];
  state.tracers = [];
  state.events = [];
  resetMission(state);
}
function endFlight(state, reason, events) {
  if (state.screen !== SCREEN.PLAY) return;
  state.screen = SCREEN.OVER;
  state.overReason = reason;
  state.banner = 'SORTIE ENDED';
  state.bannerSub = reason + ' · PRESS R TO RETRY';
  state.bannerTimer = 99;
  events.push('crash');
}
function updateEffects(state, dt) {
  for (const number of state.numbers) { number.life -= dt; number.y += dt * 18; }
  for (const tracer of state.tracers) tracer.life -= dt;
  state.numbers = state.numbers.filter((number) => number.life > 0);
  state.tracers = state.tracers.filter((tracer) => tracer.life > 0);
}
export function stepWorld(state, dt, controls) {
  if (state.screen !== SCREEN.PLAY) return;
  const p = state.plane;
  const events = state.events = [];
  state.elapsed += dt;
  state.timeLeft = Math.max(0, MISSION_SECONDS - state.elapsed);
  state.bannerTimer = Math.max(0, state.bannerTimer - dt);
  state.hitFlash = Math.max(0, state.hitFlash - dt);
  state.cameraShake = Math.max(0, state.cameraShake - dt);
  p.throttle = clamp(p.throttle + controls.throttleDelta * dt * 0.72, 0.08, 1);
  p.speed = approach(p.speed, 52 + p.throttle * 70, dt * 24);
  let horizontal = controls.steerX;
  let vertical = -controls.steerY;
  if (controls.mouseActive && horizontal === 0 && vertical === 0) {
    horizontal = clamp((controls.mouseX * 520 - p.x) / 150, -1, 1);
    vertical = clamp(((145 - controls.mouseY * 105) - p.y) / 90, -1, 1);
  }
  p.x = clamp(p.x + horizontal * 102 * dt, -650, 650);
  p.y += vertical * 64 * dt;
  p.z += p.speed * dt;
  p.heading = approach(p.heading, horizontal * 0.38, dt * 1.8);
  p.roll = approach(p.roll, horizontal * 0.62, dt * 2.4);
  p.pitch = approach(p.pitch, vertical * 0.24, dt * 2);
  p.fuel = Math.max(0, p.fuel - dt * (0.32 + p.throttle * 0.72));
  p.sail = clamp(p.sail + dt * (state.missionComplete ? 5 : 1.5), 0, 100);
  if (p.y < 22 && p.z < RUNWAY.z - 160) endFlight(state, 'TERRAIN IMPACT', events);
  else p.y = clamp(p.y, 22, 265);
  if (Math.abs(p.x) >= 648) endFlight(state, 'CANYON WALL', events);
  if (p.fuel <= 0) endFlight(state, 'FUEL EXHAUSTED', events);
  if (p.hull <= 0) endFlight(state, 'AIRFRAME LOST', events);
  if (state.timeLeft <= 0) endFlight(state, 'SUNSET CLOSED THE CORRIDOR', events);
  if (state.screen === SCREEN.PLAY) updateMission(state, dt, controls, events);
  updateEffects(state, dt);
}
export function flightStatus(state) {
  const p = state.plane;
  return {
    screen: state.screen, seed: state.seed, elapsed: state.elapsed, timeLeft: state.timeLeft,
    score: state.score, missionComplete: state.missionComplete, landingReady: state.landingReady,
    landingGrade: state.landingGrade, reason: state.overReason,
    plane: { x: p.x, y: p.y, z: p.z, speed: p.speed, fuel: p.fuel, hull: p.hull, throttle: p.throttle },
    rings: state.rings.map((ring) => ({ id: ring.id, progress: ring.progress, collected: ring.collected })),
    rival: { hull: state.rival.hull, disabled: state.rival.disabled, attackTimer: state.rival.attackTimer }
  };
}
export { STEP };
