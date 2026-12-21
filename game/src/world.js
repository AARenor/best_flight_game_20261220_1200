import { DURATION, GATES, RUNWAY, SCREEN, STEP, clamp, approach } from './config.js';
import { makeLandscape } from './terrain.js';
import { updateMission } from './mission.js';
import { createRival, updateRival } from './rivals.js';
import { createWeather, updateWeather } from './weather.js';

export function createWorld(seed = 1) {
  const state = { seed: Number(seed) || 1, cameraMode: 0 };
  resetWorld(state); state.screen = SCREEN.START;
  return state;
}
export function resetWorld(state) {
  Object.assign(state, {
    screen: SCREEN.PLAY, phase: 'gates', score: 0, elapsed: 0, timeLeft: DURATION,
    gates: GATES.map((gate) => ({ ...gate, done: false })), gatesCleared: 0,
    dropProgress: 0, cargo: 3, landingQuality: null, reason: '',
    message: 'FLY THE ALPINE WAYPOINTS', messageTime: 5,
    hitFlash: 0, cameraShake: 0, wallTick: 0, floaters: [], wind: 0,
    landscape: makeLandscape(state.seed), weather: createWeather(state.seed), rival: createRival(state.seed),
    plane: { x: 0, y: 120, z: 0, speed: 105, throttle: 0.65, fuel: 100, hull: 100,
      heading: 270, roll: 0, pitch: 0, verticalSpeed: 0, gear: false }
  });
  return state;
}
export function startFlight(state) { resetWorld(state); state.screen = SCREEN.PLAY; return state; }
export function addFloater(state, text, color = '#ffd166') {
  state.floaters.push({ text, color, life: 1.8 });
  if (state.floaters.length > 5) state.floaters.shift();
}
export function updateWorld(state, controls = {}, dt = STEP) {
  if (state.screen !== SCREEN.PLAY) return [];
  const events = []; const p = state.plane; const previousZ = p.z;
  state.elapsed += dt; state.timeLeft = Math.max(0, DURATION - state.elapsed);
  updateWeather(state, dt);
  p.throttle = clamp(p.throttle + (controls.throttle || 0) * dt * 0.36, 0.05, 1);
  const power = p.fuel > 0 ? p.throttle : 0;
  const targetSpeed = 58 + power * 105 - (controls.brake ? 38 : 0) - (100 - p.hull) * 0.12;
  p.speed = approach(p.speed, targetSpeed, dt * 26);
  p.roll = approach(p.roll, clamp(controls.roll || 0, -1, 1) * 0.58, dt * 2.4);
  p.pitch = approach(p.pitch, clamp(controls.pitch || 0, -1, 1) * 0.45, dt * 2.0);
  let lift = p.pitch * 92 - (p.speed < 70 ? 15 : 0) - (1 - p.throttle) * 5;
  if (state.phase === 'landing' && p.z > RUNWAY.z - 360 && !controls.pitch) lift -= 20;
  p.verticalSpeed = approach(p.verticalSpeed, lift, dt * 38);
  p.x = clamp(p.x + (p.roll * p.speed * 0.7 + state.wind) * dt, -390, 390);
  p.y = clamp(p.y + p.verticalSpeed * dt, 0, 340);
  p.z += p.speed * dt; p.heading = 270 + p.roll * 30 + state.wind * 0.8;
  p.gear = state.phase === 'landing' && p.z > RUNWAY.z - 420;
  p.fuel = Math.max(0, p.fuel - dt * (0.1 + power * 0.34));
  state.messageTime = Math.max(0, state.messageTime - dt); state.hitFlash = Math.max(0, state.hitFlash - dt);
  state.cameraShake = Math.max(0, state.cameraShake - dt); state.wallTick = Math.max(0, state.wallTick - dt);
  state.floaters.forEach((f) => { f.life -= dt; }); state.floaters = state.floaters.filter((f) => f.life > 0);
  events.push(...updateMission(state, previousZ, dt, controls));
  events.push(...updateRival(state, controls, dt));
  if (Math.abs(p.x) >= 364 && state.screen === SCREEN.PLAY) {
    p.hull = Math.max(0, p.hull - dt * 20); state.message = 'ALPINE WALL // CENTER THE AIRCRAFT'; state.messageTime = 1;
    if (state.wallTick <= 0) { addFloater(state, '-HULL', '#ff6b57'); state.wallTick = 0.8; events.push('hit'); }
    if (p.hull <= 0) { state.screen = SCREEN.OVER; state.reason = 'AIRFRAME LOST // ALPINE WALL'; events.push('hit'); }
  }
  if (state.timeLeft <= 0 && state.screen === SCREEN.PLAY) { state.screen = SCREEN.OVER; state.reason = 'COURIER WINDOW EXPIRED'; events.push('hit'); }
  return events;
}
export function flightStatus(state) {
  const p = state.plane; const round = (n) => Math.round(n * 100) / 100;
  return { screen: state.screen, phase: state.phase, score: state.score, timeLeft: round(state.timeLeft),
    speed: round(p.speed), altitude: round(p.y), heading: round(p.heading), fuel: round(p.fuel), hull: round(p.hull),
    gates: state.gatesCleared, dropProgress: round(state.dropProgress), cargo: state.cargo,
    wind: round(state.wind), rival: state.rival ? { hull: state.rival.hull, cooldown: round(state.rival.cooldown), disabled: round(state.rival.disabled) } : null,
    landingQuality: state.landingQuality, reason: state.reason,
    plane: { x: round(p.x), y: round(p.y), z: round(p.z), verticalSpeed: round(p.verticalSpeed) } };
}
