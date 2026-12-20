// Original chase-plane, razor drone, tracers and floating damage numbers.
import { INTERCEPTOR, MONO } from './config.js';
import { TAU, clamp } from './camera.js';
import { bar, label } from './paint.js';
import { SCREEN_OVER, SCREEN_PLAY } from './world.js';

export function drawAircraft(ctx, state) {
  const p = state.plane;
  const x = 640 + Math.sin(state.elapsed * 31) * state.cameraShake * 22;
  const y = 492 + Math.sin(state.elapsed * 2.2) * (state.screen === SCREEN_PLAY ? 2 : 0) + p.pitch * 38;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(p.roll * 0.42);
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
  // Floats, struts and a high wing make the courier readable from behind.
  ctx.strokeStyle = '#b7c7c4'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-62, 24); ctx.lineTo(-72, 78); ctx.moveTo(62, 24); ctx.lineTo(72, 78); ctx.stroke();
  ctx.fillStyle = '#d7e1d7'; ctx.strokeStyle = '#263d4b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-73, 82, 35, 10, -0.08, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(73, 82, 35, 10, 0.08, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8e5d2';
  ctx.beginPath(); ctx.moveTo(-128, 12); ctx.lineTo(-38, -2); ctx.lineTo(38, -2); ctx.lineTo(128, 12); ctx.lineTo(122, 25); ctx.lineTo(35, 17); ctx.lineTo(-35, 17); ctx.lineTo(-122, 25); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e87c5f';
  ctx.beginPath(); ctx.moveTo(-126, 12); ctx.lineTo(-42, 1); ctx.lineTo(-38, 9); ctx.lineTo(-119, 21); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(126, 12); ctx.lineTo(42, 1); ctx.lineTo(38, 9); ctx.lineTo(119, 21); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2ead5';
  ctx.beginPath(); ctx.moveTo(0, -72); ctx.quadraticCurveTo(25, -42, 22, 34); ctx.lineTo(12, 70); ctx.lineTo(-12, 70); ctx.lineTo(-22, 34); ctx.quadraticCurveTo(-25, -42, 0, -72); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1b5266';
  ctx.beginPath(); ctx.ellipse(0, -37, 13, 18, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8df4e5'; ctx.beginPath(); ctx.ellipse(-4, -42, 4, 7, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e87c5f'; ctx.fillRect(-13, 38, 26, 8);
  ctx.fillStyle = '#f2ead5';
  ctx.beginPath(); ctx.moveTo(-12, 56); ctx.lineTo(-48, 72); ctx.lineTo(-46, 80); ctx.lineTo(0, 68); ctx.lineTo(46, 80); ctx.lineTo(48, 72); ctx.lineTo(12, 56); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#263d4b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(0, -94); ctx.stroke();
  ctx.fillStyle = '#d7e1d7'; ctx.beginPath(); ctx.ellipse(0, -96, 34, 5, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffca7a'; ctx.beginPath(); ctx.arc(-119, 17, 4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8df4e5'; ctx.beginPath(); ctx.arc(119, 17, 4, 0, TAU); ctx.fill();
  label(ctx, 'NV-07', 0, 52, 11, '#263d4b', 'center', '800', MONO);
  ctx.restore();
}

export function drawInterceptor(ctx, state, camera) {
  const drone = state.interceptor;
  if (!drone.active && !drone.down) return;
  const point = camera.project(drone.x, drone.y, drone.z);
  if (!point || point.x < -180 || point.x > 1460 || point.y < -180 || point.y > 900) return;
  const s = clamp(point.scale * 0.85, 0.35, 1.5);
  ctx.save(); ctx.translate(point.x, point.y); ctx.scale(s, s);
  if (drone.down) {
    ctx.strokeStyle = '#ff8b75'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-22, -18); ctx.lineTo(22, 18); ctx.moveTo(22, -18); ctx.lineTo(-22, 18); ctx.stroke();
    label(ctx, 'DISABLED', 0, 42, 13, '#ffb08e', 'center', '700', MONO);
    ctx.restore(); return;
  }
  ctx.shadowColor = '#ff6f61'; ctx.shadowBlur = 16;
  ctx.fillStyle = '#402f3d'; ctx.strokeStyle = '#ff9a7d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -19); ctx.lineTo(15, -4); ctx.lineTo(10, 17); ctx.lineTo(-10, 17); ctx.lineTo(-15, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d36b62'; ctx.fillRect(-40, -5, 80, 7);
  ctx.fillStyle = '#1a2433';
  ctx.beginPath(); ctx.ellipse(-40, -7, 14, 5, 0, 0, TAU); ctx.ellipse(40, -7, 14, 5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffdf9e'; ctx.beginPath(); ctx.arc(0, 2, 4, 0, TAU); ctx.fill();
  ctx.shadowBlur = 0;
  label(ctx, 'RAZOR · 700 MS', 0, -32, 12, '#ffb08e', 'center', '800', MONO);
  bar(ctx, -35, 27, 70, drone.hp / INTERCEPTOR.maxHp, '#ff8b75');
  ctx.restore();
}

export function drawEffects(ctx, state, camera) {
  for (const tracer of state.tracers) {
    const a = camera.project(tracer.x, tracer.y, tracer.z);
    const b = camera.project(tracer.tx, tracer.ty, tracer.tz);
    if (!a || !b) continue;
    ctx.strokeStyle = tracer.friendly ? 'rgba(141,244,229,' + (tracer.life / tracer.maxLife) + ')' : 'rgba(255,128,104,' + (tracer.life / tracer.maxLife) + ')';
    ctx.lineWidth = tracer.friendly ? 2 : 3;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  for (const number of state.numbers) {
    const point = camera.project(number.x, number.y, number.z);
    if (!point) continue;
    const alpha = clamp(number.life / number.maxLife, 0, 1);
    label(ctx, (number.friendly ? '−' : '−') + number.amount, point.x, point.y, 25, number.friendly ? 'rgba(141,244,229,' + alpha + ')' : 'rgba(255,145,116,' + alpha + ')', 'center', '800', MONO);
  }
}

export function drawReticle(ctx, state, camera) {
  const drone = state.interceptor;
  const point = drone.active ? camera.project(drone.x, drone.y, drone.z) : null;
  const locked = point && Math.abs(point.x - 640) < 150 && Math.abs(point.y - 330) < 150;
  ctx.save();
  ctx.strokeStyle = locked ? 'rgba(141,244,229,0.85)' : 'rgba(216,255,241,0.42)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(640, 330, 28, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 292); ctx.lineTo(640, 312); ctx.moveTo(640, 348); ctx.lineTo(640, 368); ctx.moveTo(602, 330); ctx.lineTo(622, 330); ctx.moveTo(658, 330); ctx.lineTo(678, 330); ctx.stroke();
  if (locked) label(ctx, 'LOCK', 640, 286, 11, '#8df4e5', 'center', '800', MONO);
  ctx.restore();
}
