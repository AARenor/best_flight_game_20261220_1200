import { FIELD, GATES, RUNWAY, SCREEN } from './config.js';

export function updateMission(state, previousZ, dt) {
  const events = [];
  const p = state.plane;
  if (state.phase === 'gates') {
    const gate = state.gates[state.gatesCleared];
    if (gate && previousZ < gate.z && p.z >= gate.z) {
      const distance = Math.hypot(p.x - gate.x, p.y - gate.y);
      if (distance < 85) {
        gate.done = true;
        state.gatesCleared += 1;
        const bonus = Math.max(0, Math.round(250 - distance * 2));
        state.score += 500 + bonus;
        state.message = 'GATE ' + String(state.gatesCleared).padStart(2, '0') + ' / 03 CLEARED  +' + (500 + bonus);
        state.messageTime = 3;
        events.push('gate');
        if (state.gatesCleared === GATES.length) {
          state.phase = 'scan';
          state.message = 'GATES COMPLETE // DESCEND FOR THE SOLAR FIELD';
          state.messageTime = 4;
        }
      } else {
        gate.z = p.z + 260;
        state.score = Math.max(0, state.score - 100);
        state.message = 'GATE MISSED // TARGET RELOCATED AHEAD';
        state.messageTime = 4;
        events.push('hit');
      }
    }
  } else if (state.phase === 'scan') {
    const overField = p.z >= FIELD.z && p.z <= FIELD.end && Math.abs(p.x - FIELD.x) < FIELD.width / 2;
    if (overField && p.y >= 25 && p.y <= 115 && p.speed < 135) {
      state.photoProgress = Math.min(1, state.photoProgress + dt / 2.2);
      if (state.photoProgress >= 1) {
        state.phase = 'landing';
        state.score += 1000;
        state.message = 'SCAN COMPLETE // LINE UP RUNWAY 27';
        state.messageTime = 4;
        events.push('win');
      }
    }
    if (p.z > FIELD.end + 40 && state.photoProgress < 1) {
      p.z = FIELD.z - 220;
      p.y = Math.max(p.y, 70);
      state.photoProgress = 0;
      state.message = 'SCAN INCOMPLETE // REPOSITIONING FOR ANOTHER PASS';
      state.messageTime = 4;
    }
  }
  const onRunway = p.z >= RUNWAY.z && p.z <= RUNWAY.end && Math.abs(p.x - RUNWAY.x) < RUNWAY.width / 2;
  if (p.y <= 8) {
    if (onRunway && state.phase === 'landing') {
      const rough = Math.abs(p.verticalSpeed) > 22 || p.speed > 115 || Math.abs(p.roll) > 0.32;
      if (rough) p.hull = Math.max(0, p.hull - 35);
      if (p.hull <= 0 || p.speed > 150 || Math.abs(p.verticalSpeed) > 50) {
        state.screen = SCREEN.OVER;
        state.reason = 'HARD LANDING // AIRFRAME LOST';
        state.landingQuality = 'CRASH';
        events.push('hit');
      } else {
        state.landingQuality = rough ? 'FIRM' : (Math.abs(p.verticalSpeed) < 12 && p.speed < 95 ? 'PERFECT' : 'SMOOTH');
        state.score += rough ? 500 : 1500;
        state.screen = SCREEN.WIN;
        state.reason = 'RUNWAY 27 // ' + state.landingQuality + ' TOUCHDOWN';
        events.push('win');
      }
    } else {
      p.hull = Math.max(0, p.hull - 38);
      p.y = 25;
      p.verticalSpeed = 8;
      p.speed *= 0.8;
      state.hitFlash = 0.25;
      state.cameraShake = 0.18;
      state.message = 'TERRAIN STRIKE // PULL UP';
      state.messageTime = 4;
      events.push('hit');
      if (p.hull <= 0) { state.screen = SCREEN.OVER; state.reason = 'AIRFRAME LOST // TERRAIN IMPACT'; }
    }
  }
  if (state.phase === 'landing' && p.z > RUNWAY.end + 50 && state.screen === SCREEN.PLAY) {
    p.z = RUNWAY.z - 260;
    p.y = Math.max(p.y, 45);
    state.message = 'RUNWAY OVERSHOT // RESETTING APPROACH';
    state.messageTime = 4;
  }
  return events;
}