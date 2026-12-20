// Deterministic, real-rendered frames for the harness screenshot queries.
import { RUNWAY } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  const p = state.plane;
  if (name === 'start') {
    state.screen = SCREEN_TITLE;
    Object.assign(p, { x: 0, y: 125, z: 20, speed: 92, heading: 0, pitch: 0, roll: 0, throttle: 0.64, vy: 0, fuel: 88, hull: 100, water: 100 });
    Object.assign(state.hazard, { mode: 'FLARE', distance: 410, flareTimer: 0.7, flares: 0 });
    state.notice = 'CONTAIN THREE FIRE FRONTS';
    state.noticeTimer = 0;
    return state;
  }
  if (name === 'end') {
    state.screen = SCREEN_WIN;
    state.missionComplete = true;
    state.fireIndex = state.fires.length;
    for (const fire of state.fires) { fire.collected = true; fire.progress = 1; }
    Object.assign(p, { x: 0, y: RUNWAY.y + 3, z: RUNWAY.start + 80, speed: 64, heading: 0, pitch: 0, roll: 0, throttle: 0.22, vy: -4, fuel: 31, hull: 88, water: 12 });
    Object.assign(state.hazard, { mode: 'CLEAR', distance: 0, flareTimer: 0.7, flares: 12 });
    Object.assign(state, { elapsed: 63.8, timeLeft: 41.2, score: 4280, landingGrade: 'A', landingSink: 5, banner: 'FIRE LINE CONTAINED', bannerSub: 'RUNWAY 27 · GRADE A', bannerTimer: 0, noticeTimer: 0 });
    return state;
  }
  const damage = name === 'damage';
  const index = 1;
  const target = state.fires[index];
  state.screen = SCREEN_PLAY;
  state.fireIndex = index;
  for (let i = 0; i < index; i += 1) { state.fires[i].collected = true; state.fires[i].progress = 1; }
  target.progress = damage ? 0.18 : 0.62;
  Object.assign(p, {
    x: target.x + (damage ? 25 : -35), y: target.y - (damage ? 20 : 28), z: target.z - (damage ? 300 : 170),
    speed: damage ? 88 : 104, heading: 0.02, pitch: 0.02, roll: damage ? 0.42 : -0.12,
    throttle: damage ? 0.42 : 0.68, vy: damage ? -7 : 1,
    fuel: damage ? 21 : 54, hull: damage ? 34 : 82, water: damage ? 21 : 66,
  });
  Object.assign(state.hazard, { mode: damage ? 'CURTAIN' : 'FLARE', distance: damage ? 300 : Math.round(Math.hypot(p.x - target.x, p.y - target.y, p.z - target.z)), flareTimer: 0.35, flares: damage ? 9 : 4 });
  Object.assign(state, {
    elapsed: damage ? 47.2 : 31.4, timeLeft: damage ? 57.8 : 73.6,
    score: damage ? 350 : 350, hitFlash: damage ? 0.18 : 0, cameraShake: damage ? 0.12 : 0,
    curtainTime: damage ? 2.4 : 0, curtainReady: !damage,
    banner: damage ? 'HULL BREACH · BANK OR CURTAIN' : 'FIRE 02 · DROP WINDOW',
    bannerSub: damage ? 'Q WATER CURTAIN · 8 WATER · 700 MS FLARE CYCLE' : 'HOLD E · WATER DROP IN PROGRESS · LOW PASS SCOOPS',
    bannerTimer: 6, notice: '', noticeTimer: 0,
  });
  state.tracers.push({ x: target.x, y: target.groundY + 20, z: target.z, tx: p.x + (damage ? 0 : 30), ty: p.y + (damage ? 0 : 18), tz: p.z + 20, friendly: false, life: 0.34, maxLife: 0.42 });
  if (!damage) state.tracers.push({ x: p.x, y: p.y + 2, z: p.z + 14, tx: target.x, ty: target.y, tz: target.z, friendly: true, life: 0.28, maxLife: 0.42 });
  state.numbers.push({ x: damage ? p.x + 8 : target.x, y: damage ? p.y + 13 : target.y + 12, z: damage ? p.z + 30 : target.z, amount: damage ? 8 : 34, friendly: !damage, text: damage ? '−8 HULL' : '−34 WATER', life: 1.1, maxLife: 1.25 });
  return state;
}
