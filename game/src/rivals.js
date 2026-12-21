import { project } from './camera.js';
import { clamp } from './random.js';
export function createRival(seed = 1) {
  const n = Number(seed) || 1;
  return { x: 95 + (n % 3) * 18, y: 176, z: 430, hull: 100, cooldown: 1.4,
    disabled: 0, flareCooldown: 0, damageTimer: 0, lastDamage: 0, attackPulse: 0 };
}
function floater(state, text, color) {
  state.floaters.push({ text, color, life: 1.8 });
  if (state.floaters.length > 6) state.floaters.shift();
}
export function updateRival(state, controls = {}, dt = 1 / 60) {
  const rival = state.rival; const plane = state.plane; const events = [];
  if (!rival || state.screen !== 'play') return events;
  rival.damageTimer = Math.max(0, rival.damageTimer - dt);
  rival.disabled = Math.max(0, rival.disabled - dt);
  rival.flareCooldown = Math.max(0, rival.flareCooldown - dt);
  rival.attackPulse = Math.max(0, rival.attackPulse - dt * 2);
  const targetZ = plane.z + 270 + Math.sin(state.elapsed * 0.7) * 65;
  rival.z += (targetZ - rival.z) * Math.min(1, dt * 1.5);
  rival.x = clamp(plane.x * 0.35 + Math.sin(state.elapsed * 0.9 + state.seed) * 150, -300, 300);
  rival.y = clamp(plane.y + 35 + Math.cos(state.elapsed * 0.8) * 42, 45, 300);
  if (controls.flare && rival.flareCooldown <= 0) {
    rival.disabled = 2.8; rival.flareCooldown = 5; rival.cooldown = 1.2;
    state.score += 75; floater(state, 'DECOY // WARDEN BLINDED', '#ffc857');
    state.message = 'DECOY AWAY // USE THE CLEAR AIR'; state.messageTime = 2.5; events.push('gate');
  }
  rival.cooldown -= dt;
  const inRange = Math.abs(rival.z - plane.z) < 460 && Math.abs(rival.x - plane.x) < 220;
  if (state.elapsed > 5 && rival.disabled <= 0 && rival.cooldown <= 0 && inRange) {
    const damage = state.route === 'ridge' ? 3 : 2;
    plane.hull = Math.max(0, plane.hull - damage);
    rival.lastDamage = damage; rival.damageTimer = 0.7; rival.cooldown = 0.7; rival.attackPulse = 1;
    floater(state, '-' + damage + ' HULL', '#ff6b57');
    state.message = 'ASH WARDEN // BREAK OR PRESS F FOR DECOY'; state.messageTime = 1.4;
    state.hitFlash = 0.12; events.push('hit');
    if (plane.hull <= 0) { state.screen = 'over'; state.reason = 'AIRFRAME LOST // ASH WARDEN'; }
  }
  return events;
}
export function drawRival(ctx, state, camera) {
  const rival = state.rival;
  if (!rival) return;
  const point = project(camera, { x: rival.x, y: rival.y, z: rival.z });
  if (point && state.screen !== 'win') {
    ctx.save(); ctx.translate(point.x, point.y);
    const s = clamp(point.scale * 0.85, 0.25, 2.2); ctx.scale(s, s);
    ctx.strokeStyle = 'rgba(255,107,87,' + (0.25 + rival.attackPulse * 0.65) + ')'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.moveTo(0, -55); ctx.lineTo(0, 55); ctx.stroke();
    ctx.fillStyle = '#182b3c'; ctx.strokeStyle = '#ff6b57'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-12, -10); ctx.lineTo(12, -10); ctx.lineTo(34, 0); ctx.lineTo(12, 10); ctx.lineTo(-12, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffc857'; ctx.fillRect(-5, -5, 10, 10);
    ctx.strokeStyle = '#9bc7d5'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-28, -12); ctx.lineTo(-28, 12); ctx.moveTo(28, -12); ctx.lineTo(28, 12); ctx.stroke();
    ctx.restore();
    if (rival.damageTimer > 0) {
      ctx.save(); ctx.fillStyle = '#ff6b57'; ctx.font = '800 20px monospace'; ctx.textAlign = 'center';
      ctx.fillText('-' + rival.lastDamage + ' HULL', point.x, point.y - 34); ctx.restore();
    }
  }
  ctx.save(); ctx.fillStyle = 'rgba(5,15,25,0.88)'; ctx.fillRect(1000, 148, 260, 66);
  ctx.strokeStyle = '#ff6b57'; ctx.strokeRect(1000.5, 148.5, 259, 65);
  ctx.fillStyle = '#ff6b57'; ctx.font = '700 11px monospace'; ctx.textAlign = 'left';
  ctx.fillText('ASH WARDEN // ' + (rival.disabled > 0 ? 'BLINDED' : 'TRACKING'), 1012, 168);
  ctx.fillStyle = '#253249'; ctx.fillRect(1012, 180, 150, 7);
  ctx.fillStyle = '#ff6b57'; ctx.fillRect(1012, 180, 150 * rival.hull / 100, 7);
  ctx.fillStyle = '#f4fbff'; ctx.font = '700 10px monospace';
  ctx.fillText('F  DECOY' + (rival.flareCooldown > 0 ? '  ' + rival.flareCooldown.toFixed(1) + 'S' : '  READY'), 1012, 202);
  ctx.restore();
}
