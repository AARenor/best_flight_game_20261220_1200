// Flight instruments, mission cards and screen-state overlays.
import { PALETTE, RUNWAY, SCREEN } from './config.js';
import { formatNumber } from './random.js';
import { drawAircraftIcon } from './aircraft.js';

function panel(ctx, x, y, w, h, accent = PALETTE.line) {
  ctx.fillStyle = PALETTE.panel; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(160,205,198,0.42)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = accent; ctx.fillRect(x, y, w, 3);
}
function label(ctx, value, x, y, color = PALETTE.muted, size = 11, align = 'left') {
  ctx.font = '700 ' + size + 'px monospace'; ctx.textAlign = align; ctx.fillStyle = color; ctx.fillText(value, x, y);
}
function big(ctx, value, x, y, size = 34, color = PALETTE.cream, align = 'left') {
  ctx.font = '900 ' + size + 'px Arial, sans-serif'; ctx.textAlign = align; ctx.fillStyle = color; ctx.fillText(value, x, y);
}
function bar(ctx, x, y, w, value, color, background = '#263b48') {
  ctx.fillStyle = background; ctx.fillRect(x, y, w, 8);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, value)), 8);
  ctx.strokeStyle = 'rgba(245,237,213,0.28)'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 7);
}
function gauge(ctx, x, y, radius, value, name, reading, color) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#1b2c3b'; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b7b99f'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#6f8f91'; ctx.lineWidth = 1;
  for (let i = 0; i <= 10; i += 1) {
    const angle = Math.PI * 0.75 + i * Math.PI * 1.5 / 10;
    const inner = radius - (i % 5 === 0 ? 10 : 6);
    ctx.beginPath(); ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner); ctx.lineTo(Math.cos(angle) * (radius - 2), Math.sin(angle) * (radius - 2)); ctx.stroke();
  }
  const angle = Math.PI * 0.75 + Math.max(0, Math.min(1, value)) * Math.PI * 1.5;
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(angle) * (radius - 13), Math.sin(angle) * (radius - 13)); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
  label(ctx, name, 0, radius + 15, PALETTE.muted, 10, 'center');
  label(ctx, reading, 0, 5, PALETTE.cream, 10, 'center');
  ctx.restore();
}
function headingTape(ctx, state, width) {
  const heading = ((state.plane.heading * 180 / Math.PI) % 360 + 360) % 360;
  const x = width / 2 - 190, y = 12, w = 380;
  panel(ctx, x, y, w, 48, PALETTE.gold);
  ctx.save(); ctx.beginPath(); ctx.rect(x + 8, y + 5, w - 16, 25); ctx.clip();
  for (let d = -60; d <= 60; d += 10) {
    const tx = x + w / 2 + d * 2.7;
    ctx.strokeStyle = '#8aa9a7'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tx, y + 7); ctx.lineTo(tx, y + (d % 30 === 0 ? 23 : 17)); ctx.stroke();
    if (d % 30 === 0) label(ctx, String(Math.round((heading + d + 360) % 360)).padStart(3, '0'), tx, y + 34, PALETTE.muted, 9, 'center');
  }
  ctx.restore();
  ctx.fillStyle = PALETTE.gold; ctx.beginPath(); ctx.moveTo(x + w / 2 - 6, y + 3); ctx.lineTo(x + w / 2 + 6, y + 3); ctx.lineTo(x + w / 2, y + 11); ctx.fill();
  big(ctx, String(Math.round(heading)).padStart(3, '0') + '°', x + w / 2, y + 44, 18, PALETTE.cream, 'center');
}
function missionCard(ctx, state, x, y) {
  panel(ctx, x, y, 260, 224, PALETTE.cyan);
  label(ctx, 'RESCUE VECTOR // 07', x + 14, y + 23, PALETTE.cyan, 12);
  label(ctx, state.missionComplete ? 'CORRIDOR OPEN' : 'CHARGE THREE BEACONS', x + 14, y + 43, PALETTE.cream, 11);
  state.rings.forEach((ring, index) => {
    const yy = y + 70 + index * 39;
    ctx.strokeStyle = ring.collected ? PALETTE.cyan : PALETTE.gold; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + 23, yy - 4, 9, 0, Math.PI * 2); ctx.stroke();
    if (ring.collected) { ctx.fillStyle = PALETTE.cyan; ctx.beginPath(); ctx.arc(x + 23, yy - 4, 5, 0, Math.PI * 2); ctx.fill(); }
    label(ctx, '0' + (index + 1) + '  ' + (ring.collected ? 'ONLINE' : 'BEACON'), x + 42, yy, ring.collected ? PALETTE.cyan : PALETTE.cream, 11);
    bar(ctx, x + 42, yy + 8, 188, ring.progress, ring.collected ? PALETTE.cyan : PALETTE.gold);
  });
  const r = state.rival;
  label(ctx, r.disabled ? 'RIVAL // DISABLED' : 'RIVAL // NEXT ' + Math.max(0, 0.7 - r.attackTimer).toFixed(1) + ' S', x + 14, y + 196, r.disabled ? PALETTE.cyan : PALETTE.red, 10);
  label(ctx, 'HOLD E NEAR RING · SPACE TO PULSE', x + 14, y + 214, PALETTE.muted, 9);
}
function airframeCard(ctx, state, x, y) {
  const p = state.plane;
  panel(ctx, x, y, 260, 224, p.hull < 50 ? PALETTE.red : PALETTE.gold);
  label(ctx, 'AIRFRAME // KESTREL-S', x + 14, y + 23, PALETTE.gold, 12);
  drawAircraftIcon(ctx, x + 58, y + 92, 0.72, p.hull);
  label(ctx, 'HULL', x + 112, y + 57, PALETTE.muted, 10);
  big(ctx, Math.round(p.hull) + '%', x + 238, y + 60, 22, p.hull < 50 ? PALETTE.red : PALETTE.cream, 'right');
  bar(ctx, x + 112, y + 70, 126, p.hull / 100, p.hull < 50 ? PALETTE.red : PALETTE.cyan);
  label(ctx, 'FUEL', x + 112, y + 99, PALETTE.muted, 10);
  big(ctx, Math.round(p.fuel) + '%', x + 238, y + 102, 22, PALETTE.cream, 'right');
  bar(ctx, x + 112, y + 112, 126, p.fuel / 100, PALETTE.gold);
  label(ctx, 'SOLAR SAIL', x + 112, y + 141, PALETTE.muted, 10);
  bar(ctx, x + 112, y + 151, 126, p.sail / 100, PALETTE.cyan);
  label(ctx, p.hull < 50 ? 'FAULT: LIFT ASYMMETRY' : 'SYSTEMS NOMINAL', x + 14, y + 190, p.hull < 50 ? PALETTE.red : PALETTE.cyan, 10);
  label(ctx, 'THROTTLE ' + Math.round(p.throttle * 100) + '%  ·  ' + (state.missionComplete ? 'LANDING MODE' : 'CRUISE MODE'), x + 14, y + 211, PALETTE.muted, 9);
}
function bottomInstruments(ctx, state, width, height) {
  const p = state.plane;
  const y = height - 126;
  panel(ctx, 22, y, 242, 108, PALETTE.cyan);
  label(ctx, 'AIRSPEED // KNOTS', 36, y + 21, PALETTE.muted, 10);
  big(ctx, String(Math.round(p.speed * 1.15)).padStart(3, '0'), 36, y + 65, 44, PALETTE.cream);
  label(ctx, 'KT', 142, y + 63, PALETTE.cyan, 14);
  label(ctx, 'THROTTLE', 36, y + 88, PALETTE.muted, 9);
  bar(ctx, 110, y + 81, 132, p.throttle, PALETTE.gold);
  panel(ctx, width - 264, y, 242, 108, PALETTE.gold);
  label(ctx, 'ALTITUDE // FEET', width - 250, y + 21, PALETTE.muted, 10);
  big(ctx, formatNumber(p.y * 8), width - 250, y + 65, 38, PALETTE.cream);
  label(ctx, 'FT', width - 74, y + 63, PALETTE.gold, 14);
  label(ctx, 'RUNWAY 09  ·  ' + (Math.max(0, RUNWAY.z - p.z) / 10).toFixed(1) + ' KM', width - 250, y + 91, PALETTE.muted, 10);
  const gauges = [
    ['ALT', p.y / 265, String(Math.round(p.y * 8)), PALETTE.cyan],
    ['V/S', 0.5 + p.pitch, String(Math.round(-p.pitch * 900)), PALETTE.gold],
    ['FUEL', p.fuel / 100, Math.round(p.fuel) + '%', PALETTE.gold],
    ['HULL', p.hull / 100, Math.round(p.hull) + '%', p.hull < 50 ? PALETTE.red : PALETTE.cyan],
    ['SAIL', p.sail / 100, Math.round(p.sail) + '%', PALETTE.cyan]
  ];
  gauges.forEach((g, index) => gauge(ctx, 342 + index * 133, y + 48, 37, g[1], g[0], g[2], g[3]));
}
function banner(ctx, state, width) {
  if (!state.banner) return;
  const y = 82;
  ctx.fillStyle = 'rgba(12,27,43,0.72)'; ctx.fillRect(width / 2 - 300, y, 600, 48);
  ctx.strokeStyle = state.screen === SCREEN.OVER ? PALETTE.red : PALETTE.gold; ctx.strokeRect(width / 2 - 300, y, 600, 48);
  label(ctx, state.banner, width / 2, y + 20, state.screen === SCREEN.OVER ? PALETTE.red : PALETTE.gold, 13, 'center');
  label(ctx, state.bannerSub, width / 2, y + 38, PALETTE.cream, 10, 'center');
}
function overlay(ctx, state, width, height) {
  if (state.screen === SCREEN.PLAY || state.screen === SCREEN.PAUSED) {
    if (state.screen === SCREEN.PAUSED) {
      ctx.fillStyle = 'rgba(8,18,29,0.65)'; ctx.fillRect(0, 0, width, height);
      big(ctx, 'PAUSED', width / 2, height / 2, 46, PALETTE.cream, 'center');
      label(ctx, 'P / ESC TO RESUME', width / 2, height / 2 + 32, PALETTE.cyan, 13, 'center');
    }
    return;
  }
  const win = state.screen === SCREEN.WIN;
  const title = state.screen === SCREEN.TITLE;
  const x = width / 2 - 285, y = title ? 164 : 174, w = 570, h = title ? 184 : 208;
  ctx.fillStyle = 'rgba(10,24,38,0.88)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = win ? PALETTE.cyan : title ? PALETTE.gold : PALETTE.red; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  if (title) {
    big(ctx, 'AEROLITH', width / 2, y + 58, 46, PALETTE.cream, 'center');
    label(ctx, 'SOLAR RESCUE // CANYON RELAY', width / 2, y + 86, PALETTE.cyan, 14, 'center');
    label(ctx, 'ENTER OR CLICK TO LAUNCH', width / 2, y + 125, PALETTE.gold, 15, 'center');
    label(ctx, 'W/S PITCH · A/D BANK · SHIFT/CTRL THROTTLE · E CHARGE/LAND · SPACE PULSE', width / 2, y + 154, PALETTE.muted, 10, 'center');
  } else {
    big(ctx, win ? 'CORRIDOR COMPLETE' : 'SORTIE ENDED', width / 2, y + 48, 32, win ? PALETTE.cyan : PALETTE.red, 'center');
    if (win) big(ctx, 'GRADE ' + state.landingGrade, width / 2, y + 105, 44, PALETTE.gold, 'center');
    label(ctx, win ? 'RUNWAY 09 · TOUCHDOWN · ' + formatNumber(state.score) + ' PTS' : state.overReason, width / 2, y + (win ? 137 : 91), PALETTE.cream, 13, 'center');
    label(ctx, win ? 'THREE BEACONS ONLINE · RIVAL ' + (state.rival.disabled ? 'DISABLED' : 'EVADED') : 'PRESS R OR ENTER TO RETRY', width / 2, y + (win ? 165 : 123), PALETTE.muted, 11, 'center');
    label(ctx, 'ENTER / CLICK TO FLY AGAIN', width / 2, y + 190, PALETTE.gold, 12, 'center');
  }
}
export function drawHud(ctx, state, width, height) {
  ctx.fillStyle = 'rgba(10,23,37,0.9)'; ctx.fillRect(0, 0, width, 70);
  label(ctx, 'AEROLITH', 24, 31, PALETTE.cream, 22);
  label(ctx, 'SOLAR RESCUE FLIGHT SYSTEMS', 24, 51, PALETTE.cyan, 10);
  headingTape(ctx, state, width);
  label(ctx, 'SORTIE 07', width - 24, 25, PALETTE.muted, 11, 'right');
  big(ctx, 'T-' + Math.ceil(state.timeLeft) + ' S', width - 24, 53, 23, state.timeLeft < 20 ? PALETTE.red : PALETTE.gold, 'right');
  banner(ctx, state, width);
  missionCard(ctx, state, 22, 142);
  airframeCard(ctx, state, width - 282, 142);
  bottomInstruments(ctx, state, width, height);
  if (state.landingReady && state.screen === SCREEN.PLAY) {
    ctx.fillStyle = 'rgba(20,65,62,0.9)'; ctx.fillRect(width / 2 - 180, height - 158, 360, 28);
    label(ctx, 'LANDING WINDOW · PRESS E', width / 2, height - 139, PALETTE.cyan, 13, 'center');
  }
  overlay(ctx, state, width, height);
  if (state.hitFlash > 0) {
    ctx.strokeStyle = 'rgba(255,111,97,' + Math.min(0.8, state.hitFlash * 4) + ')'; ctx.lineWidth = 12; ctx.strokeRect(0, 0, width, height);
  }
  ctx.strokeStyle = 'rgba(245,237,213,0.28)'; ctx.lineWidth = 2; ctx.strokeRect(8, 8, width - 16, height - 16);
}
