import { RUNWAY, SCREEN } from './config.js';
import { resetWorld } from './world.js';

export function stageShot(shot, state) {
  resetWorld(state);
  const p = state.plane;
  if (shot === 'start') {
    state.screen = SCREEN.START;
    state.message = 'THREE GATES · ONE SOLAR SCAN · ONE LANDING';
    state.messageTime = 99;
    return state;
  }
  if (shot === 'play') {
    state.screen = SCREEN.PLAY; state.elapsed = 28.4; state.timeLeft = 81.6; state.score = 1250;
    Object.assign(p, { x: -18, y: 150, z: 560, speed: 128, throttle: 0.72, fuel: 72, hull: 88, roll: -0.08, pitch: 0.04, verticalSpeed: 4 });
    state.gates[0].done = true; state.gatesCleared = 1; state.phase = 'gates';
    state.message = 'GATE 02 // THREAD THE CANYON'; state.messageTime = 99;
    return state;
  }
  if (shot === 'photo') {
    state.screen = SCREEN.PLAY; state.elapsed = 52.6; state.timeLeft = 57.4; state.score = 2500;
    Object.assign(p, { x: 20, y: 70, z: 1510, speed: 104, throttle: 0.58, fuel: 51, hull: 78, roll: 0.1, pitch: -0.03, verticalSpeed: -3 });
    state.gates.forEach((gate) => { gate.done = true; }); state.gatesCleared = 3; state.phase = 'scan'; state.photoProgress = 0.65;
    state.message = 'LOW PASS // SOLAR ARRAY SCAN 65%'; state.messageTime = 99;
    return state;
  }
  if (shot === 'end') {
    state.screen = SCREEN.WIN; state.elapsed = 87.2; state.timeLeft = 22.8; state.score = 4250;
    Object.assign(p, { x: 0, y: 8, z: RUNWAY.z + 82, speed: 82, throttle: 0.32, fuel: 38, hull: 88, roll: 0, pitch: 0, verticalSpeed: 0 });
    state.gates.forEach((gate) => { gate.done = true; }); state.gatesCleared = 3; state.photoProgress = 1; state.phase = 'landing';
    state.landingQuality = 'PERFECT'; state.reason = 'RUNWAY 27 // PERFECT TOUCHDOWN';
    state.message = 'TOUCHDOWN // SURVEY COMPLETE'; state.messageTime = 99;
    return state;
  }
  state.screen = SCREEN.OVER; state.reason = 'SURVEY WINDOW EXPIRED';
  return state;
}