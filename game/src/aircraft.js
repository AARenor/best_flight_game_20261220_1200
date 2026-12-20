// The original Kite-4 high-wing rescue aircraft and rival vector hardware.
import { PALETTE } from './config.js';
import { project } from './camera.js';
import { clamp } from './random.js';

function path(ctx, points, fill, stroke = null, width = 1) {
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
export function drawAircraftIcon(ctx, x, y, scale = 1, hull = 100) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  path(ctx, [[0, -34], [7, -12], [34, 4], [34, 12], [8, 7], [6, 28], [16, 34], [14, 39], [0, 35], [-14, 39], [-16, 34], [-6, 28], [-8, 7], [-34, 12], [-34, 4], [-7, -12]], hull < 50 ? '#ef8c55' : '#8df4df', '#d7cfab', 1.5);
  ctx.fillStyle = '#173e50'; ctx.fillRect(-3, -23, 6, 28); ctx.restore();
}
export function drawAircraft(ctx, state, width, height) {
  const p = state.plane; const lowered = state.screen === 'win' || state.screen === 'title';
  const x = width * 0.5 + p.roll * 24; const y = height * (lowered ? 0.65 : 0.59) + p.pitch * 22;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-p.roll * 0.32); ctx.scale(1.12, 1.12);
  ctx.globalAlpha = 0.25; ctx.fillStyle = '#071a25'; ctx.beginPath(); ctx.ellipse(0, 116, 128, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  path(ctx, [[-142, 18], [-136, 2], [-42, -18], [-26, -72], [0, -104], [26, -72], [42, -18], [136, 2], [142, 18], [46, 16], [28, 58], [12, 74], [-12, 74], [-28, 58], [-46, 16]], '#d7cfab', '#102c3b', 3);
  path(ctx, [[-136, 3], [-42, -13], [-30, 2], [-48, 14], [-132, 18]], '#8df4df', '#3b7f83', 2);
  path(ctx, [[136, 3], [42, -13], [30, 2], [48, 14], [132, 18]], '#8df4df', '#3b7f83', 2);
  path(ctx, [[0, -104], [18, -62], [14, 46], [0, 76], [-14, 46], [-18, -62]], '#f5edd5', '#102c3b', 2);
  path(ctx, [[0, -86], [11, -54], [9, -22], [-9, -22], [-11, -54]], '#173e50', '#8df4df', 2);
  ctx.fillStyle = '#8df4df'; ctx.globalAlpha = 0.65; ctx.fillRect(-7, -50, 14, 5); ctx.globalAlpha = 1;
  path(ctx, [[-12, 74], [-44, 92], [-42, 101], [0, 86], [42, 101], [44, 92], [12, 74]], '#ef8c55', '#102c3b', 2);
  ctx.fillStyle = '#173e50'; ctx.fillRect(-112, 4, 34, 13); ctx.fillRect(78, 4, 34, 13);
  ctx.fillStyle = '#ffc56e'; ctx.fillRect(-108, 7, 26, 4); ctx.fillRect(82, 7, 26, 4);
  ctx.strokeStyle = '#6f9ea4'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-112, 22); ctx.lineTo(-40, 22); ctx.moveTo(40, 22); ctx.lineTo(112, 22); ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = side < 0 ? '#ff6f61' : '#8df4df'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(side * 137, 12, 5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  }
  ctx.fillStyle = '#102c3b'; ctx.font = '900 12px monospace'; ctx.textAlign = 'center'; ctx.fillText('KITE-4', 0, 44);
  ctx.fillStyle = '#ef8c55'; ctx.fillRect(-31, 54, 18, 8); ctx.fillRect(13, 54, 18, 8);
  ctx.restore();
  if (!lowered) { ctx.fillStyle = '#f5edd5'; ctx.font = '11px monospace'; ctx.textAlign = 'center'; ctx.fillText('KITE-4 // HALCYON', x, y + 135); }
}
export function drawRival(ctx, state, camera) {
  const r = state.rival; if (!r.active || r.disabled) return;
  const point = project(camera, r); if (!point) return;
  const scale = clamp(point.scale * 0.72, 0.35, 1.35);
  ctx.save(); ctx.translate(point.x, point.y); ctx.scale(scale, scale); ctx.rotate(Math.sin(state.elapsed * 2) * 0.08);
  path(ctx, [[0, -24], [12, -8], [38, -2], [38, 8], [10, 8], [6, 25], [-6, 25], [-10, 8], [-38, 8], [-38, -2], [-12, -8]], '#3b2635', '#ff6f61', 2);
  ctx.fillStyle = '#ff6f61'; ctx.fillRect(-28, -2, 16, 5); ctx.fillRect(12, -2, 16, 5);
  ctx.strokeStyle = '#ffc56e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-30, -12); ctx.lineTo(30, -12); ctx.stroke();
  ctx.restore();
  ctx.textAlign = 'center'; ctx.font = '900 12px monospace'; ctx.fillStyle = '#ff6f61'; ctx.fillText('RIVAL // 700 MS', point.x, point.y - 38 * scale);
  ctx.fillStyle = '#101c2d'; ctx.fillRect(point.x - 42, point.y + 32 * scale, 84, 6); ctx.fillStyle = '#ff6f61'; ctx.fillRect(point.x - 42, point.y + 32 * scale, 84 * r.hull / 100, 6);
}
