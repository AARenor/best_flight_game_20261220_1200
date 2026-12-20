// Fixed-step flight simulation and all mutable sortie state.
import { MISSION_SECONDS, RUNWAY, SCREEN, STEP } from './config.js';
import { approach, clamp } from './random.js';
import { createTerrain } from './terrain.js';
import { CONTRACTS, resetMission, updateMission } from './mission.js';

export function createWorld(seed) {
  const state = { seed: Number(seed) || 1, selectedMission: 0, terrain: createTerrain(Number(seed) || 1) };
  resetWorld(state);
  return {
    state,
    reset: () => resetWorld(state),
    step: (dt, controls) => stepWorld(state, dt, controls)
  };
}

export function resetWorld(state) {
  const selectedMission = clamp(Number(state.selectedMission) || 0, 0, CONTRACTS.length - 1);
  state.selectedMission = selectedMission;
  state.screen = SCREEN.TITLE;
  state.plane = { x: 0, y: 138, z: 0, speed: 82, throttle: 0.62, fuel: CONTRACTS[selectedMission].fuel, hull: 100, cargo: CONTRACTS[selectedMission].pods, heading: 0, roll: 0, pitch: 0, verticalSpeed: 0 };
  state.elapsed = 0;
  state.timeLeft = MISSION_SECONDS;
  state.score = 0;
  state.missionComplete = false;
  state.landingReady = false;
  state.landingGrade = '';
  state.overReason = '';
  state.banner = CONTRACTS[selectedMission].name + ' // ' + CONTRACTS[selectedMission].code;
  state.bannerSub = CONTRACTS[selectedMission].brief.toUpperCase();
  state.bannerTimer = 5;
  state.hitFlash = 0;
  state.cameraShake = 0;
  state.cameraMode = 0;
  state.numbers = [];
  state.tracers = [];
  state.events = [];
  state.weather = { wind: CONTRACTS[selectedMission].wind, direction: 240 + selectedMission * 35, phase: state.terrain.phase };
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
  const massFactor = 1 - p.cargo * 0.07;
  const damageFactor = p.hull < 50 ? 0.65 + p.hull / 100 * 0.35 : 1;
  const handling = massFactor * damageFactor;
  const windNow = state.weather.wind + Math.sin(state.elapsed * 0.7 + state.weather.phase) * 4;
  p.throttle = clamp(p.throttle + controls.throttleDelta * dt * 0.72, 0.08, 1);
  const speedTarget = 48 + p.throttle * 78 - p.cargo * 4 + Math.sin(state.elapsed * 0.31) * 2;
  p.speed = approach(p.speed, speedTarget, dt * (18 + handling * 8));
  let horizontal = controls.steerX;
  let vertical = -controls.steerY;
  if (controls.mouseActive && horizontal === 0 && vertical === 0) {
    horizontal = clamp((controls.mouseX * 520 - p.x) / 150, -1, 1);
    vertical = clamp(((145 - controls.mouseY * 105) - p.y) / 90, -1, 1);
  }
  p.x = clamp(p.x + (horizontal * 105 * handling + windNow * 0.42 * (1 + p.cargo * 0.12)) * dt, -650, 650);
  p.y += vertical * 64 * handling * dt;
  p.verticalSpeed = approach(p.verticalSpeed, vertical * 64 * handling, dt * 80);
  p.z += p.speed * dt;
  p.heading = approach(p.heading, horizontal * 0.42 + windNow * 0.002, dt * (1.4 + handling));
  p.roll = approach(p.roll, horizontal * 0.62 + (p.hull < 50 ? Math.sin(state.elapsed * 3) * 0.08 : 0), dt * (1.8 + handling));
  p.pitch = approach(p.pitch, vertical * 0.24, dt * 2);
  p.fuel = Math.max(0, p.fuel - dt * (0.22 + p.throttle * 0.5));
  if (p.y < 22 && p.z < RUNWAY.z - 160) endFlight(state, 'TERRAIN IMPACT', events);
  else p.y = clamp(p.y, 22, 265);
  if (Math.abs(p.x) >= 648) endFlight(state, 'RIDGE WALL', events);
  if (p.fuel <= 0) endFlight(state, 'FUEL EXHAUSTED', events);
  if (p.hull <= 0) endFlight(state, 'AIRFRAME LOST', events);
  if (state.timeLeft <= 0) endFlight(state, 'STORM CLOSED THE CORRIDOR', events);
  if (state.screen === SCREEN.PLAY) updateMission(state, dt, controls, events);
  updateEffects(state, dt);
}

export function flightStatus(state) {
  const p = state.plane;
  return {
    screen: state.screen, seed: state.seed, elapsed: state.elapsed, timeLeft: state.timeLeft,
    score: state.score, missionComplete: state.missionComplete, landingReady: state.landingReady,
    landingGrade: state.landingGrade, reason: state.overReason,
    contract: state.contract.name, selectedMission: state.selectedMission,
    weather: { wind: state.weather.wind, direction: state.weather.direction },
    plane: { x: p.x, y: p.y, z: p.z, speed: p.speed, fuel: p.fuel, hull: p.hull, cargo: p.cargo, throttle: p.throttle, heading: p.heading, roll: p.roll },
    rings: state.rings.map((ring) => ({ id: ring.id, kind: ring.kind, progress: ring.progress, collected: ring.collected })),
    rival: { hull: state.rival.hull, disabled: state.rival.disabled, attackTimer: state.rival.attackTimer, active: state.rival.active }
  };
}
export { STEP };
