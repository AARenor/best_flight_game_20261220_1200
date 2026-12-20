// Deterministic real-render states for the harness screenshot queries.
import { MISSION_SECONDS, RUNWAY, SCREEN } from './config.js';

function effect(state, hostile, text, color) {
  const p = state.plane, r = state.rival;
  state.tracers.push({
    from: hostile ? { x: r.x, y: r.y, z: r.z } : { x: p.x, y: p.y, z: p.z + 20 },
    to: hostile ? { x: p.x, y: p.y, z: p.z + 20 } : { x: r.x, y: r.y, z: r.z },
    life: 0.32, maxLife: 0.32, hostile
  });
  state.numbers.push({ x: hostile ? p.x + 30 : r.x, y: hostile ? p.y + 28 : r.y + 30, z: hostile ? p.z + 40 : r.z, text, color, life: 1.4, maxLife: 1.4 });
}
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  const p = state.plane;
  if (name === 'start') {
    state.screen = SCREEN.TITLE;
    Object.assign(p, { x: -70, y: 148, z: 30, speed: 84, throttle: 0.64, fuel: 92, hull: 96, cargo: 3, heading: -0.08, roll: -0.12, pitch: 0.03 });
    state.rings[0].progress = 0.18;
    state.rival.attackTimer = 0.35;
    state.banner = 'RIDGE RELAY // THREE RELIEF PODS';
    state.bannerSub = 'PAYLOAD CHANGES THE FLIGHT · CROSSWIND 12 KT · ORIGINAL VECTOR COURIER';
    state.bannerTimer = 99;
    return state;
  }
  if (name === 'end') {
    state.screen = SCREEN.WIN;
    state.missionComplete = true;
    state.landingReady = true;
    state.rings.forEach((ring) => { ring.collected = true; ring.progress = 1; ring.dwell = 1; });
    Object.assign(p, { x: 0, y: RUNWAY.y + 5, z: RUNWAY.z + 42, speed: 64, throttle: 0.18, fuel: 31, hull: 88, cargo: 0, heading: 0, roll: 0, pitch: -0.03 });
    state.rival.disabled = true;
    state.rival.hull = 0;
    Object.assign(state, { elapsed: 72.4, timeLeft: MISSION_SECONDS - 72.4, score: 4860, landingGrade: 'A', banner: 'TOUCHDOWN // CONTRACT COMPLETE', bannerSub: 'RUNWAY 27 · GRADE A · 4,860 PTS', bannerTimer: 99 });
    state.numbers.push({ x: 0, y: RUNWAY.y + 45, z: RUNWAY.z, text: 'TOUCHDOWN +1200', color: '#8df4df', life: 1.4, maxLife: 1.4 });
    return state;
  }
  const damage = name === 'damage';
  state.screen = SCREEN.PLAY;
  state.rings[0].collected = true;
  state.rings[0].progress = 1;
  p.cargo = damage ? 1 : 2;
  if (damage) { state.rings[1].collected = true; state.rings[1].progress = 1; }
  const target = state.rings[damage ? 2 : 1];
  target.progress = damage ? 0.28 : 0.68;
  target.dwell = target.progress * 0.55;
  Object.assign(p, damage ?
    { x: -86, y: 112, z: 1000, speed: 88, throttle: 0.42, fuel: 28, hull: 31, heading: -0.2, roll: -0.35, pitch: -0.08 } :
    { x: 64, y: 148, z: 600, speed: 96, throttle: 0.72, fuel: 61, hull: 78, heading: 0.12, roll: 0.18, pitch: 0.02 });
  Object.assign(state.rival, damage ?
    { x: 160, y: 176, z: 1190, baseX: 160, hull: 40, attackTimer: 0.12, disabled: false, active: true } :
    { x: 210, y: 184, z: 850, baseX: 210, hull: 64, attackTimer: 0.42, disabled: false, active: true });
  Object.assign(state, {
    elapsed: damage ? 46.2 : 28.4, timeLeft: MISSION_SECONDS - (damage ? 46.2 : 28.4),
    score: damage ? 1000 : 500, hitFlash: damage ? 0.18 : 0, cameraShake: damage ? 0.12 : 0,
    banner: damage ? 'HULL BREACH // R GEAR BENT' : 'RELIEF POD 02 // HOLD E TO DELIVER',
    bannerSub: damage ? 'DAMAGE CHANGES HANDLING · 700 MS RIVAL CYCLE · MASS 18 KG' : 'CROSSWIND 12 KT · 700 MS RIVAL CYCLE · MASS 36 KG',
    bannerTimer: 99
  });
  effect(state, true, damage ? '-9 HULL' : '-6 HULL', '#ff6f61');
  if (!damage) effect(state, false, '-25 DRONE', '#ffc56e');
  return state;
}
