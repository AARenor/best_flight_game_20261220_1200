import { FIELD, GATES, RUNWAY, SCREEN } from './config.js';
import { addFloater } from './world.js';

export function updateMission(state, previousZ, dt, controls = {}) {
  const events = []; const p = state.plane;
  if (state.phase === 'gates') {
    const gate = state.gates[state.gatesCleared];
    if (gate && previousZ < gate.z && p.z >= gate.z) {
      const distance = Math.hypot(p.x - gate.x, p.y - gate.y);
      if (distance < gate.r) {
        gate.done = true; state.gatesCleared += 1;
        const bonus = Math.max(0, Math.round(300 - distance * 2)); state.score += 500 + bonus;
        addFloater(state, '+' + (500 + bonus), '#63f3d4');
        state.message = gate.name + ' WAYPOINT CLEARED  +' + (500 + bonus); state.messageTime = 3; events.push('gate');
        if (state.gatesCleared === GATES.length) { state.phase = 'drop'; state.message = 'WAYPOINTS CLEAR // DESCEND TO THE DEPOT'; state.messageTime = 4; }
      } else {
        gate.z = p.z + 260; state.score = Math.max(0, state.score - 75); p.hull = Math.max(0, p.hull - 8);
        addFloater(state, '-8 HULL', '#ff6b57'); state.message = 'WAYPOINT MISSED // TARGET RELOCATED AHEAD'; state.messageTime = 4; events.push('hit');
      }
    }
  } else if (state.phase === 'drop') {
    const overDepot = p.z >= FIELD.z && p.z <= FIELD.end && Math.abs(p.x - FIELD.x) < FIELD.width / 2;
    const stable = p.y >= 25 && p.y <= 125 && p.speed < 140;
    if (overDepot && stable && controls.drop) {
      state.dropProgress = Math.min(1, state.dropProgress + dt / 1.6);
      state.message = 'CARGO WINCH // HOLD E · ' + Math.round(state.dropProgress * 100) + '%'; state.messageTime = 0.3;
      if (state.dropProgress >= 1) {
        state.phase = 'landing'; state.cargo = 0; state.score += 1000; addFloater(state, '+1000 DELIVERY', '#63f3d4');
        state.message = 'DELIVERY COMPLETE // LINE UP RUNWAY 09'; state.messageTime = 4; events.push('gate');
      }
    } else if (overDepot && stable) {
      state.message = 'DEPOT BELOW // HOLD E TO WINCH CARGO'; state.messageTime = 0.4;
    }
    if (p.z > FIELD.end + 40 && state.dropProgress < 1) {
      p.z = FIELD.z - 220; p.y = Math.max(p.y, 70); p.speed = Math.min(p.speed, 115); state.dropProgress = 0;
      p.hull = Math.max(0, p.hull - 5); addFloater(state, '-5 HULL', '#ff6b57');
      state.message = 'DELIVERY INCOMPLETE // REPOSITIONING FOR ANOTHER PASS'; state.messageTime = 4; events.push('hit');
    }
  }
  const onRunway = p.z >= RUNWAY.z && p.z <= RUNWAY.end && Math.abs(p.x - RUNWAY.x) < RUNWAY.width / 2;
  if (p.y <= 10) {
    if (onRunway && state.phase === 'landing') {
      const rough = Math.abs(p.verticalSpeed) > 24 || p.speed > 125 || Math.abs(p.roll) > 0.35 || Math.abs(state.wind) > 9;
      if (rough) { p.hull = Math.max(0, p.hull - 25); addFloater(state, '-25 HULL', '#ff6b57'); }
      if (p.hull <= 0 || p.speed > 155 || Math.abs(p.verticalSpeed) > 55) {
        state.screen = SCREEN.OVER; state.reason = 'HARD LANDING // AIRFRAME LOST'; state.landingQuality = 'CRASH'; events.push('hit');
      } else {
        state.landingQuality = rough ? 'FIRM' : (Math.abs(p.verticalSpeed) < 14 && p.speed < 100 ? 'PERFECT' : 'SMOOTH');
        state.score += rough ? 500 : 1500; state.screen = SCREEN.WIN; state.reason = 'RUNWAY 09 // ' + state.landingQuality.toUpperCase() + ' TOUCHDOWN'; events.push('win');
      }
    } else {
      p.hull = Math.max(0, p.hull - 32); p.y = 28; p.verticalSpeed = 10; p.speed *= 0.78;
      state.hitFlash = 0.25; state.cameraShake = 0.18; addFloater(state, '-32 HULL', '#ff6b57');
      state.message = 'TERRAIN STRIKE // PULL UP'; state.messageTime = 4; events.push('hit');
      if (p.hull <= 0) { state.screen = SCREEN.OVER; state.reason = 'AIRFRAME LOST // TERRAIN IMPACT'; }
    }
  }
  if (state.phase === 'landing' && p.z > RUNWAY.end + 50 && state.screen === SCREEN.PLAY) {
    p.z = RUNWAY.z - 260; p.y = Math.max(p.y, 45); p.speed = Math.min(p.speed, 115); p.hull = Math.max(0, p.hull - 5);
    addFloater(state, '-5 HULL', '#ff6b57'); state.message = 'RUNWAY OVERSHOOT // RESETTING APPROACH'; state.messageTime = 4;
  }
  return events;
}
