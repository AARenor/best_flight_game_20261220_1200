// The original Kestrel-S solar rescue aircraft, drawn as layered vector hardware.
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
export function drawAircraft(ctx, state, width, height) {
  const p = state.plane;
  const shake = state.cameraShake > 0 ? Math.sin(state.elapsed * 93) * state.cameraShake * 22 : 0;
  const x = width * 0.5 + p.roll * 82 + shake;
  const y = height * 0.625 + p.pitch * 72;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-p.roll * 0.3);
  const scale = state.cameraMode ? 0.82 : 1.04;
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(8,20,30,0.45)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 14;
  path(ctx, [[-238, 12], [-176, -14], [-52, -2], [0, 18], [52, -2], [176, -14], [238, 12], [174, 48], [48, 32], [0, 44], [-48, 32], [-174, 48]], '#d7d7bd', '#263b48', 3);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  path(ctx, [[-224, 10], [-170, -7], [-58, 4], [-48, 25], [-170, 37]], '#2d8f92', '#173e50', 2);
  path(ctx, [[224, 10], [170, -7], [58, 4], [48, 25], [170, 37]], '#2d8f92', '#173e50', 2);
  path(ctx, [[-205, 12], [-164, 2], [-72, 10], [-66, 23], [-169, 29]], '#75d4c5');
  path(ctx, [[205, 12], [164, 2], [72, 10], [66, 23], [169, 29]], '#75d4c5');
  panelLines(ctx, [[-185, 9, -178, 27], [-145, 5, -140, 25], [-105, 7, -102, 24], [185, 9, 178, 27], [145, 5, 140, 25], [105, 7, 102, 24]], 'rgba(16,52,64,0.55)');
  path(ctx, [[-238, 12], [-218, 7], [-204, 31], [-224, 35]], '#ef8c55');
  path(ctx, [[238, 12], [218, 7], [204, 31], [224, 35]], '#ef8c55');
  path(ctx, [[-44, 80], [-118, 112], [-110, 128], [-28, 106], [0, 112], [28, 106], [110, 128], [118, 112], [44, 80]], '#e8e2c8', '#263b48', 3);
  path(ctx, [[-110, 112], [-92, 105], [-86, 119], [-110, 128]], '#ef8c55');
  path(ctx, [[110, 112], [92, 105], [86, 119], [110, 128]], '#ef8c55');
  path(ctx, [[0, -154], [30, -112], [38, -30], [30, 78], [14, 118], [-14, 118], [-30, 78], [-38, -30], [-30, -112]], '#f5edd5', '#263b48', 3);
  path(ctx, [[0, -145], [13, -105], [15, 72], [0, 102], [-15, 72], [-13, -105]], '#d7e2d4');
  path(ctx, [[-30, -30], [-52, 62], [-30, 82], [-14, 118], [-14, 20]], '#c4cdbd', '#263b48', 2);
  path(ctx, [[30, -30], [52, 62], [30, 82], [14, 118], [14, 20]], '#c4cdbd', '#263b48', 2);
  path(ctx, [[-22, -82], [0, -112], [22, -82], [18, -42], [-18, -42]], '#173e50', '#8df4df', 2);
  path(ctx, [[-15, -78], [0, -99], [15, -78], [12, -53], [-12, -53]], '#6fb4bd');
  path(ctx, [[-8, -75], [0, -88], [8, -75]], 'rgba(245,237,213,0.65)');
  ctx.fillStyle = '#ef8c55'; ctx.fillRect(-34, 38, 68, 9);
  ctx.fillStyle = '#263b48'; ctx.font = '700 12px monospace'; ctx.textAlign = 'center'; ctx.fillText('KESTREL-S', 0, 68);
  ctx.strokeStyle = '#8df4df'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -154); ctx.lineTo(0, -184); ctx.stroke();
  const spin = state.elapsed * 28;
  ctx.save(); ctx.translate(0, -181); ctx.rotate(spin);
  ctx.strokeStyle = 'rgba(245,237,213,0.8)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(42, 0); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#ff6f61'; ctx.beginPath(); ctx.arc(-228, 13, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8df4df'; ctx.beginPath(); ctx.arc(228, 13, 5, 0, Math.PI * 2); ctx.fill();
  if (p.hull < 55) {
    ctx.strokeStyle = '#ff6f61'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(28, 12); ctx.lineTo(42, 26); ctx.lineTo(32, 38); ctx.lineTo(48, 52); ctx.stroke();
    ctx.fillStyle = 'rgba(255,111,97,0.35)';
    ctx.beginPath(); ctx.arc(48, 42 - (state.elapsed * 20 % 35), 14, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.font = '700 11px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.cream;
  ctx.fillText('KESTREL-S  //  SOLAR RESCUE', x, y + 155 * scale);
}
export function drawAircraftIcon(ctx, x, y, scale, hull) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  path(ctx, [[0, -42], [8, -12], [42, 8], [42, 17], [8, 10], [6, 34], [18, 42], [0, 38], [-18, 42], [-6, 34], [-8, 10], [-42, 17], [-42, 8], [-8, -12]], hull < 50 ? '#ef8c55' : '#8df4df', '#d7cfab', 1.5);
  ctx.fillStyle = '#173e50'; ctx.fillRect(-3, -25, 6, 35);
  ctx.restore();
}
