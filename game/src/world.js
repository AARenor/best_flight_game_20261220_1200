// Fixed-step flight simulation and all mutable sortie state.
import { MISSION_SECONDS, RUNWAY, SCREEN, STEP } from './config.js';
import { approach, clamp, wrapAngle } from './random.js';
import { createTerrain } from './terrain.js';
import { CONTRACTS } from './config.js';
import { resetMission, updateMission, updateRival } from './mission.js';

export function createWorld(seed = 1, contractIndex = 0) {
  const state = { seed: Number(seed) || 1, contractIndex, contract: CONTRACTS[contractIndex], terrain: createTerrain(seed) };
  resetMission(state); state.screen = SCREEN.TITLE;
  return state;
}
export function startFlight(state) {
  resetMission(state); state.screen = SCREEN.PLAY;
}
export function selectContract(state, index) {
  if (index < 0 || index >= CONTRACTS.length) return;
  state.contractIndex = index; state.contract = CONTRACTS[index];
  state.terrain = createTerrain(state.seed + index * 13); resetMission(state); state.screen = SCREEN.TITLE;
}
function endFlight(state, events, reason) {
  state.screen = SCREEN.OVER; state.overReason = reason; state.banner = 'SORTIE ENDED';
  state.bannerSub = reason + ' · PRESS R TO FLY AGAIN'; state.bannerTimer = 99; events.push('crash');
}
export function updateWorld(state, controls, dt) {
  if (state.screen !== SCREEN.PLAY) return [];
  const events = []; const p = state.plane;
  state.elapsed += dt; state.timeLeft = Math.max(0, state.timeLeft - dt);
  let rollInput = controls.roll; let pitchInput = controls.pitch;
  if (controls.mouseActive) {
    rollInput += clamp((controls.mouseX - 640) / 330, -1, 1) * 0.72;
    pitchInput += clamp((controls.mouseY - 360) / 250, -1, 1) * 0.58;
  }
  p.throttle = clamp(p.throttle + (controls.throttleUp - controls.throttleDown) * dt * 0.52, 0.12, 1);
  p.roll = approach(p.roll, clamp(rollInput, -1, 1) * 0.68, dt * 2.7);
  p.pitch = approach(p.pitch, clamp(pitchInput, -1, 1) * 0.48, dt * 2.4);
  p.heading = wrapAngle(p.heading + p.roll * dt * 0.52);
  const damageDrag = p.hull < 55 ? (55 - p.hull) * 0.22 : 0;
  const targetSpeed = 58 + p.throttle * 102 - p.payload * 0.22 - damageDrag - (p.fuel <= 0 ? 42 : 0);
  p.speed = approach(p.speed, targetSpeed, dt * 20);
  p.x += (p.roll * 46 + Math.sin(p.heading) * p.speed * 0.18 + state.weather.wind * 0.42) * dt;
  p.y += (p.pitch * 58 - (1 - p.throttle) * 5.5) * dt;
  p.z += p.speed * 0.43 * dt;
  p.fuel = Math.max(0, p.fuel - dt * (0.24 + p.throttle * 0.38));
  p.x = clamp(p.x, -430, 430); p.y = clamp(p.y, 12, 430);
  if (p.y <= 14 && p.z < RUNWAY.z - 180) endFlight(state, events, 'TERRAIN IMPACT // PULL UP');
  if (Math.abs(p.x) >= 429) endFlight(state, events, 'CORRIDOR LIMIT // CENTER THE AIRCRAFT');
  if (state.screen === SCREEN.PLAY) updateMission(state, dt, controls, events);
  if (state.screen === SCREEN.PLAY) updateRival(state, dt, controls, events);
  for (const number of state.numbers) number.life -= dt;
  for (const tracer of state.tracers) tracer.life -= dt;
  state.numbers = state.numbers.filter((number) => number.life > 0);
  state.tracers = state.tracers.filter((tracer) => tracer.life > 0);
  state.hitFlash = Math.max(0, state.hitFlash - dt); state.cameraShake = Math.max(0, state.cameraShake - dt);
  state.bannerTimer = Math.max(0, state.bannerTimer - dt);
  if (state.timeLeft <= 0 && state.screen === SCREEN.PLAY) endFlight(state, events, 'FUEL WINDOW EXPIRED');
  return events;
}
export function flightStatus(state) {
  const p = state.plane; const r = state.rival;
  return {
    screen: state.screen, contract: state.contract.name, contractIndex: state.contractIndex,
    elapsed: Number(state.elapsed.toFixed(2)), timeLeft: Number(state.timeLeft.toFixed(2)),
    phase: state.phase, beacons: state.beacons, rescued: state.rescued, rescueProgress: Number(state.rescueProgress.toFixed(2)),
    score: state.score, landingReady: state.landingReady, landing: state.landing,
    plane: { x: Number(p.x.toFixed(1)), y: Number(p.y.toFixed(1)), z: Number(p.z.toFixed(1)), speed: Number(p.speed.toFixed(1)), fuel: Number(p.fuel.toFixed(1)), hull: Number(p.hull.toFixed(1)), throttle: Number(p.throttle.toFixed(2)), heading: Number(p.heading.toFixed(3)), roll: Number(p.roll.toFixed(3)) },
    rings: state.rings.map((ring) => ({ id: ring.id, collected: ring.collected, missed: ring.missed })),
    rival: { hull: r.hull, disabled: r.disabled, attackTimer: Number(r.attackTimer.toFixed(2)), active: r.active },
    reason: state.overReason || state.winReason
  };
}
export { STEP, MISSION_SECONDS };
