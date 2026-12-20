// The original Mule-7 high-wing storm courier, drawn as layered vector hardware.
import { PALETTE } from './config.js';

function path(ctx, points, fill, stroke = null, width = 1) {
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function panelLines(ctx, points, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 1;
  for (const pair of points) {
    ctx.beginPath(); ctx.moveTo(pair[0], pair[1]); ctx.lineTo(pair[2], pair[3]); ctx.stroke();
  }
}
function pod(ctx, x, y, scale, delivered) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.globalAlpha = delivered ? 0.22 : 1;
  path(ctx, [[-25, -10], [18, -10], [28, 0], [18, 12], [-25, 12], [-32, 0]], delivered ? '#65747a' : '#ef8c55', '#263b48', 2);
  ctx.fillStyle = delivered ? '#a7b4b2' : '#f5edd5'; ctx.fillRect(-17, -5, 28, 4);
  ctx.fillStyle = '#263b48'; ctx.font = '700 8px monospace'; ctx.textAlign = 'center'; ctx.fillText(delivered ? 'SENT' : 'RELIEF', 0, 7);
  ctx.restore();
}
export function drawAircraft(ctx, state, width, height) {
  const p = state.plane;
  const shake = state.cameraShake > 0 ? Math.sin(state.elapsed * 93) * state.cameraShake * 22 : 0;
  const x = width * 0.5 + p.roll * 72 + shake;
  const y = height * 0.61 + p.pitch * 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-p.roll * 0.28);
  const scale = state.cameraMode ? 0.82 : 1.0;
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(8,20,30,0.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 15;
  // High wing and its built-up ribs.
  path(ctx, [[-250, -18], [-176, -42], [-48, -28], [0, -12], [48, -28], [176, -42], [250, -18], [178, 14], [48, 2], [0, 18], [-48, 2], [-178, 14]], '#d7d7bd', '#263b48', 3);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  path(ctx, [[-236, -17], [-174, -34], [-58, -21], [-48, 2], [-176, 8]], '#2d8f92', '#173e50', 2);
  path(ctx, [[236, -17], [174, -34], [58, -21], [48, 2], [176, 8]], '#2d8f92', '#173e50', 2);
  path(ctx, [[-214, -15], [-168, -27], [-76, -17], [-68, -3], [-170, 1]], '#75d4c5');
  path(ctx, [[214, -15], [168, -27], [76, -17], [68, -3], [170, 1]], '#75d4c5');
  panelLines(ctx, [[-190, -18, -182, 3], [-148, -25, -142, 1], [-106, -22, -102, -1], [190, -18, 182, 3], [148, -25, 142, 1], [106, -22, 102, -1]], 'rgba(16,52,64,0.55)');
  // Wing struts and cargo pods make the payload legible in the chase view.
  ctx.strokeStyle = '#263b48'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-142, 4); ctx.lineTo(-74, 92); ctx.moveTo(142, 4); ctx.lineTo(74, 92); ctx.stroke();
  pod(ctx, -156, 42, 0.82, p.cargo < 3);
  pod(ctx, 156, 42, 0.82, p.cargo < 2);
  pod(ctx, 0, 112, 0.72, p.cargo < 1);
  // Tailplane.
  path(ctx, [[-44, 82], [-122, 112], [-112, 130], [-28, 108], [0, 114], [28, 108], [112, 130], [122, 112], [44, 82]], '#e8e2c8', '#263b48', 3);
  path(ctx, [[-112, 112], [-92, 105], [-86, 121], [-112, 130]], '#ef8c55');
  path(ctx, [[112, 112], [92, 105], [86, 121], [112, 130]], '#ef8c55');
  // Fuselage, cockpit and panel seams.
  path(ctx, [[0, -158], [32, -112], [40, -30], [32, 80], [15, 120], [-15, 120], [-32, 80], [-40, -30], [-32, -112]], '#f5edd5', '#263b48', 3);
  path(ctx, [[0, -148], [14, -105], [16, 74], [0, 104], [-16, 74], [-14, -105]], '#d7e2d4');
  path(ctx, [[-32, -30], [-54, 62], [-30, 84], [-15, 120], [-15, 20]], '#c4cdbd', '#263b48', 2);
  path(ctx, [[32, -30], [54, 62], [30, 84], [15, 120], [15, 20]], '#c4cdbd', '#263b48', 2);
  path(ctx, [[-23, -84], [0, -116], [23, -84], [19, -42], [-19, -42]], '#173e50', '#8df4df', 2);
  path(ctx, [[-16, -80], [0, -102], [16, -80], [13, -54], [-13, -54]], '#6fb4bd');
  path(ctx, [[-8, -77], [0, -90], [8, -77]], 'rgba(245,237,213,0.65)');
  ctx.fillStyle = '#ef8c55'; ctx.fillRect(-35, 36, 70, 9);
  ctx.fillStyle = '#263b48'; ctx.font = '700 12px monospace'; ctx.textAlign = 'center'; ctx.fillText('MULE-7', 0, 68);
  panelLines(ctx, [[-22, -20, 22, -20], [-25, 2, 25, 2], [-20, 84, 20, 84]], 'rgba(38,59,72,0.45)');
  // Twin propellers and navigation lights.
  for (const side of [-1, 1]) {
    const px = side * 112, py = -30;
    ctx.fillStyle = '#263b48'; ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(px, py); ctx.rotate(state.elapsed * 28 * side);
    ctx.strokeStyle = 'rgba(245,237,213,0.82)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.moveTo(0, -10); ctx.lineTo(0, 10); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#ff6f61'; ctx.beginPath(); ctx.arc(-240, -17, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8df4df'; ctx.beginPath(); ctx.arc(240, -17, 5, 0, Math.PI * 2); ctx.fill();
  if (p.hull < 55) {
    ctx.strokeStyle = '#ff6f61'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(28, 12); ctx.lineTo(42, 26); ctx.lineTo(32, 38); ctx.lineTo(48, 52); ctx.stroke();
    ctx.fillStyle = 'rgba(255,111,97,0.35)';
    ctx.beginPath(); ctx.arc(48, 42 - (state.elapsed * 20 % 35), 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(40,48,55,0.42)';
    ctx.beginPath(); ctx.arc(58, 20 - (state.elapsed * 13 % 45), 20, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.font = '700 11px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.cream;
  ctx.fillText('MULE-7  //  EMBERPOST', x, y + 151 * scale);
}
export function drawAircraftIcon(ctx, x, y, scale, hull, cargo = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  path(ctx, [[0, -42], [8, -12], [42, 8], [42, 17], [8, 10], [6, 34], [18, 42], [0, 38], [-18, 42], [-6, 34], [-8, 10], [-42, 17], [-42, 8], [-8, -12]], hull < 50 ? '#ef8c55' : '#8df4df', '#d7cfab', 1.5);
  ctx.fillStyle = '#173e50'; ctx.fillRect(-3, -25, 6, 35);
  for (let i = 0; i < cargo; i += 1) { ctx.fillStyle = '#ef8c55'; ctx.fillRect(-30 + i * 22, 22, 14, 7); }
  ctx.restore();
}
