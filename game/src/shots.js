// Deterministic, real-rendered frames for the harness screenshot queries.
import { RUNWAY } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  const p = state.plane;
  const drone = state.interceptor;
  if (name === 'start') {
    state.screen = SCREEN_TITLE;
    Object.assign(p, { x: 0, y: RUNWAY.y + 3, z: RUNWAY.start - 140, speed: 0, heading: 0, pitch: 0, roll: 0, throttle: 0.18, vy: 0, fuel: 82, hull: 100 });
    Object.assign(drone, { x: 180, y: 160, z: RUNWAY.start + 420, active: false, down: false, hp: 100 });
    state.notice = 'WINCH THREE MEDICAL BEACONS';
    state.noticeTimer = 0;
    return state;
  }
  if (name === 'end') {
    state.screen = SCREEN_WIN;
    state.missionComplete = true;
    state.beaconIndex = state.beacons.length;
    for (const beacon of state.beacons) { beacon.collected = true; beacon.progress = 1; }
    Object.assign(p, { x: 0, y: RUNWAY.y + 3, z: RUNWAY.start + 80, speed: 64, heading: 0, pitch: 0, roll: 0, throttle: 0.22, vy: -4, fuel: 31, hull: 88 });
    Object.assign(drone, { x: 160, y: 130, z: p.z + 260, active: false, down: true, hp: 0 });
    Object.assign(state, { elapsed: 63.8, timeLeft: 36.2, score: 3860, landingGrade: 'A', landingSink: 5, banner: 'RESCUE COMPLETE', bannerSub: 'RUNWAY 09 · GRADE A', bannerTimer: 10, noticeTimer: 0 });
    return state;
  }
  const damage = name === 'damage';
  const index = damage ? 1 : 2;
  const target = state.beacons[index];
  state.screen = SCREEN_PLAY;
  state.beaconIndex = index;
  for (let i = 0; i < index; i += 1) { state.beacons[i].collected = true; state.beacons[i].progress = 1; }
  Object.assign(p, {
    x: target.x - 18, y: target.y + 12, z: target.z - 260,
    speed: damage ? 88 : 104, heading: 0.02, pitch: 0.02, roll: damage ? 0.42 : -0.12,
    throttle: damage ? 0.42 : 0.68, vy: damage ? -7 : 1, fuel: damage ? 21 : 54, hull: damage ? 34 : 82,
  });
  Object.assign(drone, { x: p.x + 70, y: p.y + 22, z: p.z + 205, hp: damage ? 55 : 75, active: true, down: false, fireTimer: 0.35, shots: damage ? 9 : 4, mode: damage ? 'EVADE' : 'WEAVE' });
  Object.assign(state, {
    elapsed: damage ? 47.2 : 31.4, timeLeft: damage ? 52.8 : 68.6,
    score: damage ? 1500 : 900, hitFlash: damage ? 0.18 : 0, cameraShake: damage ? 0.12 : 0,
    banner: damage ? 'HULL BREACH · BANK OR DECOY' : 'BEACON 03 · WINCH WINDOW',
    bannerSub: damage ? 'Q DECOY · 7 FUEL · 700 MS THREAT CYCLE' : 'HOLD E WITHIN 170 M · F / CLICK TO FIRE',
    bannerTimer: 6, notice: '', noticeTimer: 0,
  });
  state.tracers.push({ x: drone.x, y: drone.y, z: drone.z, tx: p.x + (damage ? 0 : 30), ty: p.y + (damage ? 0 : 18), tz: p.z + 20, friendly: false, life: 0.34, maxLife: 0.42 });
  state.tracers.push({ x: p.x, y: p.y + 2, z: p.z + 14, tx: drone.x, ty: drone.y, tz: drone.z, friendly: true, life: 0.28, maxLife: 0.42 });
  state.numbers.push({ x: damage ? p.x + 8 : drone.x, y: damage ? p.y + 13 : drone.y + 10, z: damage ? p.z + 30 : drone.z, amount: damage ? 8 : 25, friendly: !damage, life: 1.1, maxLife: 1.25 });
  return state;
}
