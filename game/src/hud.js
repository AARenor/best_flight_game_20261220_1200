// Flown instruments, contract cards and screen-state overlays.
import { PALETTE, RUNWAY, SCREEN } from './config.js';
import { formatNumber } from './random.js';
import { drawAircraftIcon } from './aircraft.js';

function panel(ctx, x, y, w, h, accent = PALETTE.line) {
  ctx.fillStyle = PALETTE.panel; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = accent; ctx.fillRect(x, y, 4, h);
}
function label(ctx, text, x, y, color = PALETTE.muted, size = 12, align = 'left') {
  ctx.fillStyle = color; ctx.font = '700 ' + size + 'px monospace'; ctx.textAlign = align; ctx.fillText(text, x, y);
}
function bar(ctx, x, y, w, value, color) {
  ctx.fillStyle = '#203b4b'; ctx.fillRect(x, y, w, 8);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, value / 100)), 8);
  ctx.strokeStyle = '#6f9ea4'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 7);
}
function gauge(ctx, x, y, radius, name, value, max, unit, color) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(7, 22, 34, 0.88)'; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6f9ea4'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, radius - 6, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * Math.max(0, Math.min(1, value / max))); ctx.stroke();
  for (let i = 0; i <= 8; i += 1) {
    const angle = Math.PI * 0.75 + i * Math.PI * 1.5 / 8;
    ctx.strokeStyle = '#a7c4c5'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Math.cos(angle) * (radius - 11), Math.sin(angle) * (radius - 11)); ctx.lineTo(Math.cos(angle) * (radius - 15), Math.sin(angle) * (radius - 15)); ctx.stroke();
  }
  const angle = Math.PI * 0.75 + Math.PI * 1.5 * Math.max(0, Math.min(1, value / max));
  ctx.strokeStyle = '#f5edd5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(angle) * (radius - 18), Math.sin(angle) * (radius - 18)); ctx.stroke();
  ctx.fillStyle = '#f5edd5'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  label(ctx, name, 0, radius + 16, '#a7c4c5', 10, 'center');
  label(ctx, Math.round(value) + unit, 0, 5, '#f5edd5', 11, 'center'); ctx.restore();
}
function headingTape(ctx, state) {
  const p = state.plane; const heading = (90 + p.heading * 180 / Math.PI + 360) % 360;
  panel(ctx, 440, 18, 400, 48, '#6f9ea4');
  ctx.save(); ctx.beginPath(); ctx.rect(448, 22, 384, 38); ctx.clip();
  for (let i = -6; i <= 6; i += 1) {
    const x = 640 + i * 34; const degrees = (Math.round(heading / 10) * 10 + i * 10 + 360) % 360;
    ctx.strokeStyle = '#a7c4c5'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 28); ctx.lineTo(x, i % 2 ? 36 : 42); ctx.stroke();
    if (i % 2 === 0) label(ctx, String(degrees).padStart(3, '0'), x, 57, '#a7c4c5', 10, 'center');
  }
  ctx.restore(); ctx.fillStyle = '#ffc56e'; ctx.beginPath(); ctx.moveTo(640, 22); ctx.lineTo(634, 32); ctx.lineTo(646, 32); ctx.closePath(); ctx.fill();
  label(ctx, String(Math.round(heading)).padStart(3, '0') + '°', 640, 46, '#f5edd5', 18, 'center');
  label(ctx, 'HDG', 456, 46, '#8df4df', 11);
}
function missionPanel(ctx, state) {
  const x = 24; const y = 112; panel(ctx, x, y, 268, 232, '#8df4df');
  label(ctx, state.contract.code + ' // ' + state.contract.name, x + 16, y + 24, '#f5edd5', 13);
  label(ctx, state.phase === 'beacons' ? 'FLY THE BEACON CHAIN' : state.phase === 'rescue' ? 'WINCH THE STRANDED GLIDER' : 'RUNWAY ' + RUNWAY.name + ' // LANDING', x + 16, y + 46, '#ffc56e', 11);
  state.rings.forEach((ring, index) => {
    const yy = y + 76 + index * 28; const status = ring.collected ? 'CLEAR' : ring.missed ? 'MISSED' : 'AHEAD';
    ctx.strokeStyle = ring.collected ? '#8df4df' : ring.missed ? '#ef8c55' : '#6f9ea4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 22, yy - 4, 6, 0, Math.PI * 2); ctx.stroke();
    label(ctx, '0' + (index + 1) + '  BEACON', x + 38, yy, '#f5edd5', 11); label(ctx, status, x + 246, yy, ring.collected ? '#8df4df' : '#a7c4c5', 10, 'right');
  });
  const rescueY = y + 166; label(ctx, state.rescued ? 'GLIDER SECURED' : 'HOLD E // WINCH GLIDER', x + 16, rescueY, state.rescued ? '#8df4df' : '#f5edd5', 11);
  bar(ctx, x + 16, rescueY + 10, 232, state.rescued ? 100 : state.rescueProgress / 1.4 * 100, '#8df4df');
  label(ctx, state.landingReady ? 'RUNWAY ' + RUNWAY.name + ' // E TO TOUCHDOWN' : 'RUNWAY ' + RUNWAY.name + ' // ' + Math.max(0, Math.round(RUNWAY.z - state.plane.z)) + ' M', x + 16, y + 207, '#ffc56e', 11);
  label(ctx, 'RIVAL // NEXT ' + Math.max(0, state.rival.attackTimer).toFixed(1) + ' S', x + 16, y + 225, '#ff6f61', 10);
}
function aircraftPanel(ctx, state) {
  const x = 988; const y = 112; const p = state.plane; panel(ctx, x, y, 268, 232, '#ffc56e');
  label(ctx, 'AIRFRAME // KITE-4', x + 16, y + 24, '#f5edd5', 13); drawAircraftIcon(ctx, x + 52, y + 73, 0.72, p.hull);
  label(ctx, 'HULL', x + 104, y + 57, '#a7c4c5', 11); label(ctx, Math.round(p.hull) + '%', x + 244, y + 57, p.hull < 50 ? '#ff6f61' : '#8df4df', 15, 'right'); bar(ctx, x + 104, y + 65, 140, p.hull, p.hull < 50 ? '#ff6f61' : '#8df4df');
  label(ctx, 'FUEL', x + 104, y + 91, '#a7c4c5', 11); label(ctx, Math.round(p.fuel) + '%', x + 244, y + 91, '#ffc56e', 15, 'right'); bar(ctx, x + 104, y + 99, 140, p.fuel, '#ffc56e');
  label(ctx, 'PAYLOAD', x + 104, y + 125, '#a7c4c5', 11); label(ctx, Math.round(p.payload) + ' KG', x + 244, y + 125, '#ef8c55', 13, 'right'); bar(ctx, x + 104, y + 133, 140, p.payload / 60 * 100, '#ef8c55');
  label(ctx, p.hull < 50 ? 'SYSTEMS DEGRADED' : 'SYSTEMS NOMINAL', x + 16, y + 166, p.hull < 50 ? '#ff6f61' : '#8df4df', 11);
  label(ctx, 'MASS ' + Math.round(p.payload + 32) + ' KG · TURN ' + Math.round(100 - p.payload * 0.5) + '%', x + 16, y + 187, '#a7c4c5', 10);
  label(ctx, 'WIND ' + String(state.weather.wind).padStart(3, '0') + ' KT · ' + (state.contractIndex === 2 ? 'NIGHT' : 'CHASE') + ' MODE', x + 16, y + 207, '#a7c4c5', 10);
  label(ctx, 'THROTTLE ' + Math.round(p.throttle * 100) + '%', x + 16, y + 225, '#f5edd5', 10);
}
function flightInstruments(ctx, state) {
  const p = state.plane;
  panel(ctx, 24, 574, 254, 118, '#8df4df'); label(ctx, 'AIRSPEED // KNOTS', 40, 598, '#a7c4c5', 11);
  label(ctx, String(Math.round(p.speed)).padStart(3, '0'), 40, 648, '#f5edd5', 42); label(ctx, 'KT', 142, 646, '#8df4df', 16);
  label(ctx, 'THROTTLE', 40, 674, '#a7c4c5', 10); bar(ctx, 112, 666, 142, p.throttle * 100, '#ffc56e');
  panel(ctx, 1002, 574, 254, 118, '#ffc56e'); label(ctx, 'ALTITUDE // FEET', 1018, 598, '#a7c4c5', 11);
  label(ctx, formatNumber(p.y * 6.56), 1018, 648, '#f5edd5', 42); label(ctx, 'FT', 1170, 646, '#ffc56e', 16);
  label(ctx, 'V/S ' + (p.pitch >= 0 ? '+' : '') + Math.round(p.pitch * 1200) + ' FPM', 1018, 674, '#a7c4c5', 10);
  gauge(ctx, 376, 632, 39, 'ALT', p.y, 430, '', '#8df4df');
  gauge(ctx, 496, 632, 39, 'V/S', Math.abs(p.pitch) * 100, 100, '', '#8df4df');
  gauge(ctx, 616, 632, 39, 'FUEL', p.fuel, 100, '', '#ffc56e');
  gauge(ctx, 736, 632, 39, 'HULL', p.hull, 100, '', p.hull < 50 ? '#ff6f61' : '#8df4df');
  gauge(ctx, 856, 632, 39, 'LOAD', p.payload / 60 * 100, 100, '', '#ef8c55');
}
function banner(ctx, state) {
  if (state.screen === SCREEN.TITLE || state.screen === SCREEN.WIN || state.screen === SCREEN.OVER) return;
  const text = state.bannerTimer > 0 ? state.banner : state.phase === 'rescue' ? 'HOLD E NEAR THE GLIDER // WINCH' : state.phase === 'landing' ? 'RUNWAY 09 // E TO LAND' : 'FOLLOW THE AMBER BEACONS';
  const sub = state.bannerTimer > 0 ? state.bannerSub : 'W/S THROTTLE · ARROWS OR MOUSE ATTITUDE · SPACE PULSE';
  panel(ctx, 356, 82, 568, 62, '#ffc56e'); label(ctx, text, 640, 108, '#f5edd5', 15, 'center'); label(ctx, sub, 640, 130, '#ffc56e', 10, 'center');
}
function titleOverlay(ctx, state) {
  panel(ctx, 350, 142, 580, 220, '#8df4df');
  label(ctx, 'HALCYON RUN', 640, 190, '#f5edd5', 40, 'center'); label(ctx, 'CLOUDSEED RESCUE // KITE-4', 640, 216, '#8df4df', 14, 'center');
  label(ctx, 'ENTER OR CLICK TO LAUNCH', 640, 246, '#ffc56e', 15, 'center');
  state.contract && [0, 1, 2].forEach((index) => {
    const x = 374 + index * 182; const selected = state.contractIndex === index;
    ctx.fillStyle = selected ? 'rgba(141,244,223,0.16)' : 'rgba(7,22,34,0.65)'; ctx.fillRect(x, 266, 168, 54);
    ctx.strokeStyle = selected ? '#8df4df' : '#6f9ea4'; ctx.strokeRect(x + 0.5, 266.5, 167, 53);
    label(ctx, '0' + (index + 1) + '  ' + ['DAWN', 'RIVER', 'NIGHT'][index], x + 10, 286, selected ? '#8df4df' : '#a7c4c5', 11);
    label(ctx, selected ? 'SELECTED' : 'PRESS ' + (index + 1), x + 10, 306, '#f5edd5', 10);
  });
  label(ctx, 'W/S THROTTLE · ARROWS / MOUSE ATTITUDE · E WINCH + LAND · SPACE PULSE · P PAUSE', 640, 348, '#a7c4c5', 10, 'center');
}
function endOverlay(ctx, state) {
  const won = state.screen === SCREEN.WIN; const accent = won ? '#8df4df' : '#ff6f61';
  panel(ctx, 356, 82, 568, 178, accent);
  label(ctx, won ? 'TOUCHDOWN' : 'SORTIE ENDED', 640, 122, accent, 32, 'center');
  label(ctx, won ? 'RUNWAY ' + RUNWAY.name + ' // CONTRACT COMPLETE' : state.overReason, 640, 148, '#f5edd5', 12, 'center');
  if (won) label(ctx, state.landing ? state.landing.quality : 'FIRM TOUCHDOWN', 640, 174, '#ffc56e', 16, 'center');
  label(ctx, 'SCORE ' + formatNumber(state.score) + '  ·  BEACONS ' + state.beacons + '/3  ·  RESCUE ' + (state.rescued ? 'YES' : 'NO'), 640, 200, '#f5edd5', 12, 'center');
  label(ctx, 'HULL ' + Math.round(state.plane.hull) + '%  ·  FUEL ' + Math.round(state.plane.fuel) + '%  ·  TIME ' + Math.round(state.elapsed) + ' S', 640, 222, '#a7c4c5', 10, 'center');
  label(ctx, 'R TO FLY AGAIN  ·  1 / 2 / 3 CHANGE CONTRACT', 640, 246, '#ffc56e', 10, 'center');
}
export function drawHud(ctx, state, width, height) {
  headingTape(ctx, state); missionPanel(ctx, state); aircraftPanel(ctx, state); flightInstruments(ctx, state); banner(ctx, state);
  label(ctx, 'HR // FLIGHT SYSTEMS', 24, 38, '#8df4df', 12); label(ctx, 'SCORE ' + formatNumber(state.score), 24, 60, '#f5edd5', 14);
  label(ctx, state.contract.code + ' · ' + state.contract.name, 1256, 38, '#f5edd5', 12, 'right'); label(ctx, 'T-' + Math.ceil(state.timeLeft) + ' S', 1256, 62, '#ffc56e', 18, 'right');
  if (state.screen === SCREEN.TITLE) titleOverlay(ctx, state);
  if (state.screen === SCREEN.WIN || state.screen === SCREEN.OVER) endOverlay(ctx, state);
  if (state.screen === SCREEN.PAUSED) { panel(ctx, 480, 300, 320, 80, '#ffc56e'); label(ctx, 'PAUSED // P TO RESUME', 640, 348, '#f5edd5', 18, 'center'); }
  if (state.hitFlash > 0) { ctx.strokeStyle = 'rgba(255,111,97,' + Math.min(0.8, state.hitFlash * 4) + ')'; ctx.lineWidth = 12; ctx.strokeRect(0, 0, width, height); }
  ctx.strokeStyle = 'rgba(245,237,213,0.28)'; ctx.lineWidth = 2; ctx.strokeRect(8, 8, width - 16, height - 16);
}
