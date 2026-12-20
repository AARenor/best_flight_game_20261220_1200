// Fire-front rings, flame plumes, drop progress and distance callouts.
import { MONO } from './config.js';
import { TAU, clamp } from './camera.js';
import { bar, label } from './paint.js';

export function drawFireFront(ctx, state, camera, fire, index) {
  if (fire.collected) return;
  const point = camera.project(fire.x, fire.y, fire.z);
  const ground = camera.project(fire.x, fire.groundY + 4, fire.z);
  if (!point || point.x < -180 || point.x > 1460 || point.y < -180 || point.y > 900) return;
  const active = index === state.fireIndex;
  const radius = clamp(54 * point.scale, 17, 82);
  if (ground) {
    const s = clamp(ground.scale, 0.25, 1.4);
    for (let i = 0; i < 5; i += 1) {
      const rise = (i * 25 + (state.elapsed * 11) % 25) * s;
      ctx.fillStyle = 'rgba(45, 48, 58, ' + (0.24 - i * 0.035) + ')';
      ctx.beginPath();
      ctx.arc(ground.x + Math.sin(state.elapsed + i * 1.7) * 9 * s + i * 5 * s, ground.y - rise, (10 + i * 4) * s, 0, TAU);
      ctx.fill();
    }
    for (let i = -1; i <= 1; i += 1) {
      const height = (24 + Math.sin(state.elapsed * 7 + i * 2) * 7) * s;
      ctx.fillStyle = i === 0 ? '#ffd166' : '#ff6b4a';
      ctx.beginPath();
      ctx.moveTo(ground.x + i * 13 * s, ground.y);
      ctx.lineTo(ground.x + (i * 13 - 8) * s, ground.y - height * 0.45);
      ctx.lineTo(ground.x + i * 13 * s, ground.y - height);
      ctx.lineTo(ground.x + (i * 13 + 9) * s, ground.y - height * 0.4);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.strokeStyle = active ? '#ffd166' : 'rgba(255,209,102,0.32)';
  ctx.lineWidth = active ? 3 : 1.5;
  ctx.shadowColor = active ? '#ff9f43' : 'transparent';
  ctx.shadowBlur = active ? 20 : 0;
  ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * 0.56, 0, 0, TAU); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.setLineDash([6, 8]);
  ctx.beginPath(); ctx.ellipse(0, 0, radius * 0.72, radius * 0.38, 0, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = active ? '#fff1d6' : '#c99b62';
  ctx.fillRect(-5, -radius * 0.95, 10, radius * 0.58);
  ctx.fillStyle = '#67e8f9';
  ctx.beginPath(); ctx.arc(0, -radius * 0.98, 5, 0, TAU); ctx.fill();
  if (active) {
    const distance = Math.round(Math.hypot(state.plane.x - fire.x, state.plane.y - fire.y, state.plane.z - fire.z));
    label(ctx, 'FIRE 0' + (index + 1), 0, -radius - 25, 15, '#fff1d6', 'center', '800', MONO);
    label(ctx, distance + ' M', 0, -radius - 7, 13, '#ffd166', 'center', '800', MONO);
    if (fire.progress > 0) {
      bar(ctx, -radius, radius * 0.72, radius * 2, fire.progress, '#67e8f9');
      label(ctx, 'DROP ' + Math.round(fire.progress * 100) + '%', 0, radius * 0.72 + 25, 12, '#fff1d6', 'center', '700', MONO);
    }
  }
  ctx.restore();
}

export function drawMissionTargets(ctx, state, camera) {
  for (let i = 0; i < state.fires.length; i += 1) drawFireFront(ctx, state, camera, state.fires[i], i);
}
