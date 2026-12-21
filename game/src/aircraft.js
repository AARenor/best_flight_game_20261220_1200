import { clamp } from './random.js';
function polygon(ctx, points, fill, stroke = null, width = 1) {
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function line(ctx, points, color, width = 1) {
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}
export function drawAircraftIcon(ctx, x, y, scale = 1, hull = 100) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  polygon(ctx, [[0,-30],[6,-10],[31,5],[31,12],[7,7],[5,25],[14,31],[12,35],[0,31],[-12,35],[-14,31],[-5,25],[-7,7],[-31,12],[-31,5],[-6,-10]], hull > 35 ? '#d9f4ed' : '#ff6b57', '#0b2437', 1.5);
  polygon(ctx, [[0,-23],[4,-5],[0,20],[-4,-5]], '#ffc857'); ctx.restore();
}
export function drawAircraft(ctx, state, width, height) {
  const p = state.plane; const x = width * 0.5 + p.roll * 82; const y = height * 0.585 + p.pitch * 58;
  ctx.save(); ctx.translate(x, y); ctx.rotate(p.roll * 0.17); ctx.scale(1.18, 1.18);
  const shadow = ctx.createRadialGradient(0, 112, 4, 0, 112, 130);
  shadow.addColorStop(0, 'rgba(0,0,0,0.42)'); shadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadow; ctx.beginPath(); ctx.ellipse(0, 112, 145, 24, 0, 0, Math.PI * 2); ctx.fill();
  const exhaust = ctx.createRadialGradient(0, 92, 2, 0, 92, 48);
  exhaust.addColorStop(0, 'rgba(99,243,212,0.9)'); exhaust.addColorStop(0.35, 'rgba(255,200,87,0.3)'); exhaust.addColorStop(1, 'rgba(255,107,87,0)');
  ctx.fillStyle = exhaust; ctx.beginPath(); ctx.ellipse(0, 96, 34, 52, 0, 0, Math.PI * 2); ctx.fill();
  const wing = ctx.createLinearGradient(-150, 0, 150, 0);
  wing.addColorStop(0, '#17324a'); wing.addColorStop(0.18, '#2d6478'); wing.addColorStop(0.5, '#ffc857'); wing.addColorStop(0.82, '#2d6478'); wing.addColorStop(1, '#17324a');
  polygon(ctx, [[-12,-38],[-38,-12],[-154,30],[-158,48],[-42,32],[-25,70],[-8,74],[0,58],[8,74],[25,70],[42,32],[158,48],[154,30],[38,-12],[12,-38]], wing, '#080f1d', 2);
  polygon(ctx, [[-142,31],[-152,43],[-48,27],[-38,17]], '#ff6b57', '#381f2a', 1);
  polygon(ctx, [[142,31],[152,43],[48,27],[38,17]], '#ff6b57', '#381f2a', 1);
  line(ctx, [[-135,36],[-48,23]], '#f4fbff', 2); line(ctx, [[135,36],[48,23]], '#f4fbff', 2);
  const body = ctx.createLinearGradient(-28, 0, 30, 0);
  body.addColorStop(0, '#102d4b'); body.addColorStop(0.28, '#2d6478'); body.addColorStop(0.52, '#d9f4ed'); body.addColorStop(0.78, '#2d6478'); body.addColorStop(1, '#102d4b');
  polygon(ctx, [[0,-119],[13,-91],[18,-42],[22,8],[17,70],[10,105],[0,119],[-10,105],[-17,70],[-22,8],[-18,-42],[-13,-91]], body, '#080f1d', 2);
  polygon(ctx, [[0,-108],[7,-82],[5,-52],[-5,-52],[-7,-82]], '#ffc857', '#9b5c4d', 1);
  const glass = ctx.createLinearGradient(0, -62, 0, -5);
  glass.addColorStop(0, '#b9f4ef'); glass.addColorStop(0.25, '#3d8ea8'); glass.addColorStop(0.7, '#102d4b'); glass.addColorStop(1, '#080f1d');
  polygon(ctx, [[0,-67],[11,-45],[12,-12],[0,2],[-12,-12],[-11,-45]], glass, '#080f1d', 2);
  line(ctx, [[0,-61],[0,-4]], 'rgba(210,255,247,0.65)', 1); line(ctx, [[-9,-39],[9,-39]], 'rgba(210,255,247,0.45)', 1);
  polygon(ctx, [[-12,67],[-46,83],[-48,94],[-10,86],[0,72]], '#ff6b57', '#381f2a', 1.5);
  polygon(ctx, [[12,67],[46,83],[48,94],[10,86],[0,72]], '#ff6b57', '#381f2a', 1.5);
  polygon(ctx, [[-7,91],[-15,112],[0,105],[15,112],[7,91]], '#ffc857', '#381f2a', 1.5);
  line(ctx, [[-14,12],[-14,62]], '#9bc7d5', 1); line(ctx, [[14,12],[14,62]], '#9bc7d5', 1); line(ctx, [[-8,78],[8,78]], '#f4fbff', 2);
  ctx.fillStyle = '#082033'; ctx.font = '700 8px monospace'; ctx.textAlign = 'center'; ctx.fillText('EMBERWING 07', 0, 42);
  ctx.fillStyle = '#ff6b57'; ctx.beginPath(); ctx.arc(-151, 37, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#63f3d4'; ctx.beginPath(); ctx.arc(151, 37, 4, 0, Math.PI * 2); ctx.fill();
  if (Math.sin(state.elapsed * 5) > 0.2) { ctx.fillStyle = '#f4fbff'; ctx.beginPath(); ctx.arc(0, -117, 3, 0, Math.PI * 2); ctx.fill(); }
  if (p.gear || p.y < 22) {
    line(ctx, [[-25,48],[-34,91]], '#172b3b', 4); line(ctx, [[25,48],[34,91]], '#172b3b', 4); line(ctx, [[0,72],[0,105]], '#172b3b', 4);
    ctx.fillStyle = '#0b2437'; for (const gx of [-34, 34, 0]) { ctx.beginPath(); ctx.ellipse(gx, 94, 9, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#d9f4ed'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  if (p.hull < 45) {
    ctx.fillStyle = 'rgba(30,25,35,0.5)';
    for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.arc(22 + i * 9, 70 - i * 18, 10 + i * 4, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,243,214,0.86)'; ctx.font = '700 11px monospace'; ctx.textAlign = 'center';
  ctx.fillText('EMBERWING E-07  //  CALDERA RESCUE', x, y + 132);
}
export function drawCockpitFrame(ctx, width, height) {
  const gradient = ctx.createLinearGradient(0, height * 0.7, 0, height);
  gradient.addColorStop(0, '#142b3d'); gradient.addColorStop(1, '#050d17');
  ctx.fillStyle = gradient; ctx.fillRect(0, height * 0.78, width, height * 0.22);
  ctx.strokeStyle = '#233e50'; ctx.lineWidth = 20;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(170, height * 0.42); ctx.moveTo(width, 0); ctx.lineTo(width - 170, height * 0.42); ctx.stroke();
  ctx.strokeStyle = '#ffc857'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(170, height * 0.42); ctx.lineTo(width - 170, height * 0.42); ctx.stroke();
  ctx.fillStyle = 'rgba(99,243,212,0.18)'; ctx.fillRect(220, height * 0.82, 180, 44); ctx.fillRect(width - 400, height * 0.82, 180, 44);
}
