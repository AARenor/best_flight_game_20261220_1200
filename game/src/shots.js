// Deterministic real-render states for the harness screenshot queries.
import { RUNWAY, SCREEN } from './config.js';
import { addNumber, addTracer, resetMission } from './mission.js';

export function stageShot(shot, state) {
  resetMission(state);
  const p = state.plane; const r = state.rival;
  if (shot === 'start') {
    state.screen = SCREEN.TITLE; state.banner = 'HALCYON RUN'; state.bannerSub = 'CLOUDSEED RESCUE // THREE CONTRACTS'; state.bannerTimer = 99;
    return state;
  }
  if (shot === 'play') {
    state.screen = SCREEN.PLAY; state.elapsed = 28.4; state.timeLeft = 81.6; state.score = 500;
    Object.assign(p, { x: -18, y: 190, z: 560, speed: 128, throttle: 0.72, fuel: 72, hull: 88, roll: -0.08, pitch: 0.04 });
    state.rings[0].collected = true; state.beacons = 1; state.phase = 'beacons';
    Object.assign(r, { x: 150, y: 232, z: 860, hull: 75, attackTimer: 0.35, active: true });
    state.banner = 'BEACON 02 // THREAD THE GAP'; state.bannerSub = 'CROSSWIND 08 KT · 700 MS RIVAL CYCLE · MASS 74 KG'; state.bannerTimer = 99;
    addNumber(state, { x: p.x + 30, y: p.y + 28, z: p.z + 40 }, '-6 HULL', '#ff6f61');
    addNumber(state, r, '-25 DRONE', '#ffc56e');
    addTracer(state, r, { x: p.x, y: p.y, z: p.z + 20 }, true);
    return state;
  }
  if (shot === 'damage') {
    state.screen = SCREEN.PLAY; state.elapsed = 52.6; state.timeLeft = 57.4; state.score = 1000;
    Object.assign(p, { x: 35, y: 145, z: 1130, speed: 104, throttle: 0.58, fuel: 51, hull: 63, roll: 0.14, pitch: -0.03, payload: 42 });
    state.rings[0].collected = true; state.rings[1].collected = true; state.beacons = 2; state.phase = 'rescue'; state.rescueProgress = 0.65;
    Object.assign(r, { x: 205, y: 178, z: 1370, hull: 50, attackTimer: 0.35, active: true });
    state.banner = 'HULL BREACH // HOLD E TO WINCH'; state.bannerSub = 'DAMAGE CHANGES HANDLING · 700 MS RIVAL CYCLE · MASS 74 KG'; state.bannerTimer = 99; state.hitFlash = 0.18; state.cameraShake = 0.12;
    addNumber(state, { x: p.x + 30, y: p.y + 28, z: p.z + 40 }, '-9 HULL', '#ff6f61');
    addNumber(state, r, '-25 DRONE', '#ffc56e'); addTracer(state, r, { x: p.x, y: p.y, z: p.z + 20 }, true);
    return state;
  }
  if (shot === 'end') {
    state.screen = SCREEN.WIN; state.elapsed = 87.2; state.timeLeft = 22.8; state.score = 2850;
    Object.assign(p, { x: 0, y: 28, z: RUNWAY.z + 82, speed: 82, throttle: 0.32, fuel: 38, hull: 63, roll: 0, pitch: 0, payload: 18 });
    state.rings.forEach((ring) => { ring.collected = true; }); state.beacons = 3; state.rescued = true; state.rescueProgress = 1.4; state.phase = 'landing'; state.landingReady = true;
    state.landing = { quality: 'GREASER', speed: 82, altitude: 28, roll: 0 }; state.winReason = 'RUNWAY 09 // GREASER';
    state.banner = 'TOUCHDOWN // CONTRACT COMPLETE'; state.bannerSub = 'RUNWAY 09 // GREASER · PRESS R TO FLY AGAIN'; state.bannerTimer = 99;
    return state;
  }
  state.screen = SCREEN.OVER; state.overReason = 'HULL FAILURE // RIVAL FIRE'; state.banner = 'SORTIE ENDED'; state.bannerSub = state.overReason; state.bannerTimer = 99;
  return state;
}
