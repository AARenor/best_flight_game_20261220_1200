// Original amphibious air tanker, water/ember effects and drop reticle.
import { MONO } from './config.js';
import { TAU, clamp } from './camera.js';
import { label } from './paint.js';
import { SCREEN_OVER, SCREEN_PLAY } from './world.js';

export function drawAircraft(ctx, state) {
  const p = state.plane;
  const x = 640 + Math.sin(state.elapsed * 31) * state.cameraShake * 22;
  const y = 492 + Math.sin(state.elapsed * 2.2) * (state.screen === SCREEN_PLAY ? 2 : 0) + p.pitch * 38;
  ctx.save(); ctx.translate(x, y); ctx.rotate(p.roll * 0.42);
  const scale = state.screen === 'title' ? 1.08 : 1;
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(2, 18, 28, 0.35)';
  ctx.beginPath(); ctx.ellipse(0, 100, 116, 17, 0, 0, TAU); ctx.fill();
  if (p.hull < 45 || state.screen === SCREEN_OVER) {
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = 'rgba(40,45,52,' + (0.2 + i * 0.07) + ')';
      ctx.beginPath(); ctx.arc(-22 - i * 13, 38 - i * 17, 10 + i * 3, 0, TAU); ctx.fill();
    }
  }
  ctx.strokeStyle = '#b7c7c4'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-62, 24); ctx.lineTo(-72, 78); ctx.moveTo(62, 24); ctx.lineTo(72, 78); ctx.stroke();
  ctx.fillStyle = '#d7e1d7'; ctx.strokeStyle = '#263d4b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-73, 82, 35, 10, -0.08, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(73, 82, 35, 10, 0.08, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f4e7ce';
  ctx.beginPath(); ctx.moveTo(-128, 12); ctx.lineTo(-38, -2); ctx.lineTo(38, -2); ctx.lineTo(128, 12); ctx.lineTo(122, 25); ctx.lineTo(35, 17); ctx.lineTo(-35, 17); ctx.lineTo(-122, 25); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e76f51';
  ctx.beginPath(); ctx.moveTo(-126, 12); ctx.lineTo(-42, 1); ctx.lineTo(-38, 9); ctx.lineTo(-119, 21); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(126, 12); ctx.lineTo(42, 1); ctx.lineTo(38, 9); ctx.lineTo(119, 21); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff1d6';
  ctx.beginPath(); ctx.moveTo(0, -72); ctx.quadraticCurveTo(25, -42, 22, 34); ctx.lineTo(12, 70); ctx.lineTo(-12, 70); ctx.lineTo(-22, 34); ctx.quadraticCurveTo(-25, -42, 0, -72); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#174a5b';
  ctx.beginPath(); ctx.ellipse(0, -37, 13, 18, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#67e8f9'; ctx.beginPath(); ctx.ellipse(-4, -42, 4, 7, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2a9d8f'; ctx.fillRect(-13, 30, 26, 15);
  ctx.fillStyle = '#e76f51'; ctx.fillRect(-13, 49, 26, 8);
  ctx.fillStyle = '#fff1d6';
  ctx.beginPath(); ctx.moveTo(-12, 56); ctx.lineTo(-48, 72); ctx.lineTo(-46, 80); ctx.lineTo(0, 68); ctx.lineTo(46, 80); ctx.lineTo(48, 72); ctx.lineTo(12, 56); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#263d4b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(0, -94); ctx.stroke();
  ctx.fillStyle = '#d7e1d7'; ctx.beginPath(); ctx.ellipse(0, -96, 34, 5, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(-119, 17, 4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#67e8f9'; ctx.beginPath(); ctx.arc(119, 17, 4, 0, TAU); ctx.fill();
  label(ctx, 'FB-03', 0, 66, 11, '#263d4b', 'center', '800', MONO);
  ctx.restore();
}

export function drawEffects(ctx, state, camera) {
  for (const tracer of state.tracers) {
    const a = camera.project(tracer.x, tracer.y, tracer.z);
    const b = camera.project(tracer.tx, tracer.ty, tracer.tz);
    if (!a || !b) continue;
    ctx.strokeStyle = tracer.friendly ? 'rgba(103,232,249,' + (tracer.life / tracer.maxLife) + ')' : 'rgba(255,107,74,' + (tracer.life / tracer.maxLife) + ')';
    ctx.lineWidth = tracer.friendly ? 4 : 3;
    if (tracer.friendly) ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const number of state.numbers) {
    const point = camera.project(number.x, number.y, number.z);
    if (!point) continue;
    const alpha = clamp(number.life / number.maxLife, 0, 1);
    const text = number.text || (number.friendly ? '+' : '−') + number.amount;
    label(ctx, text, point.x, point.y, 20, number.friendly ? 'rgba(103,232,249,' + alpha + ')' : 'rgba(255,145,116,' + alpha + ')', 'center', '800', MONO);
  }
}

export function drawReticle(ctx, state, camera) {
  const fire = state.fires[state.fireIndex];
  const distance = fire ? Math.hypot(state.plane.x - fire.x, state.plane.y - fire.y, state.plane.z - fire.z) : Infinity;
  const inRange = distance <= 190;
  ctx.save();
  ctx.strokeStyle = state.scooping || inRange ? 'rgba(103,232,249,0.9)' : 'rgba(255,241,214,0.46)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(640, 330, 28, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 292); ctx.lineTo(640, 312); ctx.moveTo(640, 348); ctx.lineTo(640, 368); ctx.moveTo(602, 330); ctx.lineTo(622, 330); ctx.moveTo(658, 330); ctx.lineTo(678, 330); ctx.stroke();
  label(ctx, state.scooping ? 'SCOOPING' : inRange ? 'DROP RANGE' : 'WATER DROP', 640, 286, 11, state.scooping || inRange ? '#67e8f9' : '#fff1d6', 'center', '800', MONO);
  ctx.restore();
}
