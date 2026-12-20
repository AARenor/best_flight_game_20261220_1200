import { clamp } from './random.js';

function path(ctx, points, fill, stroke = null, width = 1) {
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
export function drawAircraftIcon(ctx, x, y, scale = 1, hull = 100) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  path(ctx, [[0,-34],[7,-12],[34,4],[34,12],[8,7],[6,28],[16,34],[14,39],[0,35],[-14,39],[-16,34],[-6,28],[-8,7],[-34,12],[-34,4],[-7,-12]], hull < 50 ? '#ff8b68' : '#77e0d1', '#fff1d2', 1.5);
  ctx.fillStyle = '#17324a'; ctx.fillRect(-3, -23, 6, 28); ctx.restore();
}
export function drawAircraft(ctx, state, width, height) {
  const p = state.plane;
  const lowered = state.screen === 'win' || state.screen === 'start';
  const x = width * 0.5 + p.roll * 24;
  const y = height * (lowered ? 0.67 : 0.62) + p.pitch * 22;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-p.roll * 0.32); ctx.scale(1.08, 1.08);
  ctx.globalAlpha = 0.28; ctx.fillStyle = '#111a2d'; ctx.beginPath(); ctx.ellipse(0, 116, 132, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  path(ctx, [[-148,18],[-140,2],[-46,-18],[-28,-70],[0,-106],[28,-70],[46,-18],[140,2],[148,18],[48,16],[29,58],[12,76],[-12,76],[-29,58],[-48,16]], '#f4e7c8', '#17324a', 3);
  path(ctx, [[-142,3],[-46,-13],[-31,2],[-50,15],[-137,18]], '#e87561', '#7e3f4d', 2);
  path(ctx, [[142,3],[46,-13],[31,2],[50,15],[137,18]], '#e87561', '#7e3f4d', 2);
  path(ctx, [[0,-106],[19,-63],[15,46],[0,78],[-15,46],[-19,-63]], '#fff5dc', '#17324a', 2);
  path(ctx, [[0,-87],[12,-55],[10,-22],[-10,-22],[-12,-55]], '#17324a', '#77e0d1', 2);
  ctx.fillStyle = '#77e0d1'; ctx.globalAlpha = 0.7; ctx.fillRect(-7, -51, 14, 5); ctx.globalAlpha = 1;
  path(ctx, [[-12,76],[-46,94],[-43,103],[0,87],[43,103],[46,94],[12,76]], '#e87561', '#17324a', 2);
  ctx.fillStyle = '#17324a'; ctx.fillRect(-116, 4, 36, 14); ctx.fillRect(80, 4, 36, 14);
  ctx.fillStyle = '#ffc56e'; ctx.fillRect(-111, 7, 27, 4); ctx.fillRect(84, 7, 27, 4);
  ctx.strokeStyle = '#b47c6d'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-116,23); ctx.lineTo(-42,23); ctx.moveTo(42,23); ctx.lineTo(116,23); ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = side < 0 ? '#ff8b68' : '#77e0d1'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(side * 142, 12, 5, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  }
  ctx.fillStyle = '#17324a'; ctx.font = '900 12px monospace'; ctx.textAlign = 'center'; ctx.fillText('AURELIA S-2', 0, 46);
  ctx.fillStyle = '#e87561'; ctx.fillRect(-32, 56, 19, 8); ctx.fillRect(13, 56, 19, 8);
  ctx.restore();
  if (!lowered) {
    ctx.fillStyle = '#fff1d2'; ctx.font = '11px monospace'; ctx.textAlign = 'center';
    ctx.fillText('AURELIA S-2 // SOLAR SURVEY', x, y + 137);
  }
}
export function drawCockpitFrame(ctx, width, height) {
  ctx.strokeStyle = '#17324a'; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(170, height * 0.42); ctx.moveTo(width, 0); ctx.lineTo(width - 170, height * 0.42); ctx.stroke();
  ctx.strokeStyle = '#d79b62'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(170, height * 0.42); ctx.lineTo(width - 170, height * 0.42); ctx.stroke();
}