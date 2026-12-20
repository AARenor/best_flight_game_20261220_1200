import { DURATION, GATES, SCREEN, STEP, clamp, approach } from './config.js';
import { makeLandscape } from './terrain.js';
import { updateMission } from './mission.js';

export function createWorld(seed = 1) {
  const state = { seed: Number(seed) || 1, cameraMode: 0 };
  resetWorld(state);
  state.screen = SCREEN.START;
  return state;
}
export function resetWorld(state) {
  Object.assign(state, {
    screen: SCREEN.PLAY, phase: 'gates', score: 0, elapsed: 0, timeLeft: DURATION,
    gates: GATES.map((gate) => ({ ...gate, done: false })), gatesCleared: 0,
    photoProgress: 0, landingQuality: null, reason: '', message: 'FLY THROUGH THE SURVEY GATES',
    messageTime: 5, hitFlash: 0, cameraShake: 0, landscape: makeLandscape(state.seed),
    plane: { x: 0, y: 120, z: 0, speed: 105, throttle: 0.65, fuel: 100, hull: 100,
      heading: 270, roll: 0, pitch: 0, verticalSpeed: 0 }
  });
  return state;
}
export function startFlight(state) {
  resetWorld(state);
  state.screen = SCREEN.PLAY;
  return state;
}
export function updateWorld(state, controls = {}, dt = STEP) {
  if (state.screen !== SCREEN.PLAY) return [];
  const events = [];
  const p = state.plane;
  const previousZ = p.z;
  state.elapsed += dt;
  state.timeLeft = Math.max(0, DURATION - state.elapsed);
  p.throttle = clamp(p.throttle + (controls.throttle || 0) * dt * 0.36, 0.05, 1);
  const power = p.fuel > 0 ? p.throttle : 0;
  const targetSpeed = 58 + power * 100 - (controls.brake ? 34 : 0) - (100 - p.hull) * 0.12;
  p.speed = approach(p.speed, targetSpeed, dt * 24);
  p.roll = approach(p.roll, clamp(controls.roll || 0, -1, 1) * 0.55, dt * 2.2);
  p.pitch = approach(p.pitch, clamp(controls.pitch || 0, -1, 1) * 0.42, dt * 1.8);
  p.verticalSpeed = approach(p.verticalSpeed, p.pitch * 85 - (p.speed < 70 ? 12 : 0) - (1 - p.throttle) * 4, dt * 35);
  p.x = clamp(p.x + p.roll * p.speed * 0.65 * dt, -370, 370);
  p.y = clamp(p.y + p.verticalSpeed * dt, 0, 320);
  p.z += p.speed * dt;
  p.heading = 270 + p.roll * 26;
  p.fuel = Math.max(0, p.fuel - dt * (0.18 + power * 0.48));
  state.messageTime = Math.max(0, state.messageTime - dt);
  state.hitFlash = Math.max(0, state.hitFlash - dt);
  state.cameraShake = Math.max(0, state.cameraShake - dt);
  events.push(...updateMission(state, previousZ, dt));
  if (Math.abs(p.x) >= 369 && state.screen === SCREEN.PLAY) {
    p.hull = Math.max(0, p.hull - dt * 18);
    state.message = 'CANYON WALL // CENTER THE AIRCRAFT';
    state.messageTime = 1;
    if (p.hull <= 0) { state.screen = SCREEN.OVER; state.reason = 'AIRFRAME LOST // CANYON WALL'; events.push('hit'); }
  }
  if (state.timeLeft <= 0 && state.screen === SCREEN.PLAY) {
    state.screen = SCREEN.OVER;
    state.reason = 'SURVEY WINDOW EXPIRED';
    events.push('hit');
  }
  return events;
}
export function flightStatus(state) {
  const p = state.plane;
  const round = (n) => Math.round(n * 100) / 100;
  return { screen: state.screen, phase: state.phase, score: state.score, timeLeft: round(state.timeLeft),
    speed: round(p.speed), altitude: round(p.y), heading: round(p.heading), fuel: round(p.fuel),
    hull: round(p.hull), gates: state.gatesCleared, photoProgress: round(state.photoProgress),
    landingQuality: state.landingQuality, reason: state.reason,
    plane: { x: round(p.x), y: round(p.y), z: round(p.z), verticalSpeed: round(p.verticalSpeed) } };
}