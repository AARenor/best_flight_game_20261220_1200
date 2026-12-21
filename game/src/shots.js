import { RUNWAY, SCREEN } from './config.js';
import { resetWorld } from './world.js';

export function stageShot(shot, state) {
  resetWorld(state); const p = state.plane;
  if (shot === 'start') {
    state.screen = SCREEN.START; state.message = 'THREE WAYPOINTS · ONE CARGO DROP · ONE LANDING'; state.messageTime = 99;
    state.rival.z = 620; return state;
  }
  if (shot === 'play') {
    state.screen = SCREEN.PLAY; state.elapsed = 28.4; state.timeLeft = 76.6; state.score = 1250;
    Object.assign(p, { x: -18, y: 150, z: 560, speed: 128, throttle: 0.72, fuel: 72, hull: 88, roll: -0.08, pitch: 0.04, verticalSpeed: 4 });
    state.gates[0].done = true; state.gatesCleared = 1; state.phase = 'gates';
    state.message = 'PASS WAYPOINT // HOLD THE CENTER'; state.messageTime = 99;
    Object.assign(state.rival, { x: 105, y: 184, z: 790, cooldown: 0.35, lastDamage: 2, damageTimer: 0.6 });
    state.floaters.push({ text: '-2 HULL', color: '#ff6b57', life: 1.8 });
    return state;
  }
  if (shot === 'drop') {
    state.screen = SCREEN.PLAY; state.elapsed = 52.6; state.timeLeft = 52.4; state.score = 2500;
    Object.assign(p, { x: 20, y: 70, z: 1510, speed: 104, throttle: 0.58, fuel: 51, hull: 78, roll: 0.1, pitch: -0.03, verticalSpeed: -3 });
    state.gates.forEach((gate) => { gate.done = true; }); state.gatesCleared = 3; state.phase = 'drop'; state.dropProgress = 0.68;
    state.message = 'DEPOT LOW PASS // HOLD E · CARGO 68%'; state.messageTime = 99;
    Object.assign(state.rival, { x: -120, y: 130, z: 1690, cooldown: 0.7, lastDamage: 2, damageTimer: 0.7 });
    return state;
  }
  if (shot === 'end') {
    state.screen = SCREEN.WIN; state.elapsed = 87.2; state.timeLeft = 17.8; state.score = 4250;
    Object.assign(p, { x: 0, y: 8, z: RUNWAY.z + 82, speed: 82, throttle: 0.32, fuel: 38, hull: 88, roll: 0, pitch: 0, verticalSpeed: 0, gear: true });
    state.gates.forEach((gate) => { gate.done = true; }); state.gatesCleared = 3; state.dropProgress = 1; state.cargo = 0; state.phase = 'landing';
    state.landingQuality = 'PERFECT'; state.reason = 'RUNWAY 09 // PERFECT TOUCHDOWN'; state.message = 'TOUCHDOWN // COURIER COMPLETE'; state.messageTime = 99;
    state.rival.z = -1000; return state;
  }
  state.screen = SCREEN.OVER; state.reason = 'COURIER WINDOW EXPIRED'; return state;
}
