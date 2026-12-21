import { FIELD, PALETTE, RUNWAY, SCREEN } from './config.js';
import { formatNumber, wrapAngle } from './random.js';
import { drawAircraftIcon } from './aircraft.js';

function panel(ctx, x, y, w, h, accent = PALETTE.line) {
  ctx.fillStyle = PALETTE.panel; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = accent; ctx.fillRect(x, y, 4, h); ctx.fillRect(x, y, 22, 2); ctx.fillRect(x + w - 22, y + h - 2, 22, 2);
}
function label(ctx, text, x, y, color = PALETTE.muted, size = 12, align = 'left') {
  ctx.fillStyle = color; ctx.font = '700 ' + size + 'px monospace'; ctx.textAlign = align; ctx.fillText(text, x, y);
}
function bar(ctx, x, y, w, value, color) {
  ctx.fillStyle = '#253249'; ctx.fillRect(x, y, w, 8);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, value / 100)), 8);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 7);
}
function phaseName(state) {
  return state.phase === 'gates' ? '01  ALPINE GATES' : state.phase === 'drop' ? '02  CARGO RECON' : '03  RUNWAY 09';
}
function objective(state) {
  if (state.phase === 'gates') return 'THREAD THE NEXT COURIER RING';
  if (state.phase === 'drop') return 'LOW PASS · HOLD E TO WINCH';
  return 'GEAR DOWN · GENTLE TOUCHDOWN';
}
function missionPanel(ctx, state) {
  panel(ctx, 22, 20, 306, 116, PALETTE.cyan);
  label(ctx, 'NORTHSTAR POST  //  SORTIE 07', 38, 42, PALETTE.cream, 14);
  label(ctx, phaseName(state), 38, 64, PALETTE.amber, 12);
  label(ctx, objective(state), 38, 84, PALETTE.muted, 10);
  label(ctx, 'GATES', 38, 107, PALETTE.muted, 10); bar(ctx, 92, 99, 112, state.gatesCleared / 3 * 100, PALETTE.cyan);
  label(ctx, state.gatesCleared + ' / 3', 214, 107, PALETTE.cream, 10);
  label(ctx, 'DROP', 38, 125, PALETTE.muted, 10); bar(ctx, 92, 117, 112, state.dropProgress * 100, PALETTE.amber);
  label(ctx, Math.round(state.dropProgress * 100) + '%', 214, 125, PALETTE.cream, 10);
  label(ctx, 'SCORE ' + String(state.score).padStart(5, '0'), 38, 151, PALETTE.cream, 12);
  label(ctx, 'T+' + state.elapsed.toFixed(1) + '  /  ' + Math.ceil(state.timeLeft) + ' S', 212, 151, PALETTE.muted, 10);
}
function headingTape(ctx, state) {
  panel(ctx, 442, 20, 396, 62, PALETTE.line);
  const heading = wrapAngle(state.plane.heading);
  ctx.save(); ctx.beginPath(); ctx.rect(454, 26, 372, 28); ctx.clip();
  for (let d = -90; d <= 90; d += 15) {
    const x = 640 + d * 2.1; const value = Math.round(heading + d);
    ctx.strokeStyle = d === 0 ? PALETTE.amber : 'rgba(255,243,214,0.45)'; ctx.lineWidth = d === 0 ? 2 : 1;
    ctx.beginPath(); ctx.moveTo(x, 31); ctx.lineTo(x, d % 30 === 0 ? 45 : 40); ctx.stroke();
    if (d % 30 === 0) label(ctx, String((value + 360) % 360).padStart(3, '0'), x, 57, PALETTE.muted, 9, 'center');
  }
  ctx.restore();
  polygonMarker(ctx, 640, 25, PALETTE.amber);
  label(ctx, formatNumber(heading) + '°', 640, 76, PALETTE.cream, 15, 'center');
  label(ctx, 'HDG', 462, 76, PALETTE.muted, 9); label(ctx, 'AUTOPILOT OFF', 818, 76, PALETTE.coral, 9, 'right');
}
function polygonMarker(ctx, x, y, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.closePath(); ctx.fill();
}
function aircraftPanel(ctx, state) {
  panel(ctx, 1000, 20, 258, 116, PALETTE.line);
  drawAircraftIcon(ctx, 1030, 53, 0.55, state.plane.hull);
  label(ctx, 'NORTHSTAR N-07', 1060, 42, PALETTE.cream, 13);
  label(ctx, state.cameraMode ? 'COCKPIT VIEW' : 'CHASE VIEW', 1060, 60, PALETTE.cyan, 10);
  label(ctx, 'HULL', 1018, 84, PALETTE.muted, 10); bar(ctx, 1060, 76, 174, state.plane.hull, state.plane.hull < 35 ? PALETTE.coral : PALETTE.cyan);
  label(ctx, Math.round(state.plane.hull) + '%', 1238, 84, PALETTE.cream, 9, 'right');
  label(ctx, 'FUEL', 1018, 105, PALETTE.muted, 10); bar(ctx, 1060, 97, 174, state.plane.fuel, PALETTE.amber);
  label(ctx, Math.round(state.plane.fuel) + '%', 1238, 105, PALETTE.cream, 9, 'right');
  label(ctx, 'WIND ' + (state.wind >= 0 ? '+' : '') + state.wind.toFixed(1) + ' KT  ·  ' + (state.plane.gear ? 'GEAR DOWN' : 'GEAR UP'), 1018, 125, state.plane.gear ? PALETTE.cyan : PALETTE.muted, 9);
}
function gauge(ctx, x, y, r, title, value, display, color, kind = 'needle') {
  const glass = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 2, x, y, r);
  glass.addColorStop(0, '#29465a'); glass.addColorStop(0.55, '#0d2233'); glass.addColorStop(1, '#050e18');
  ctx.fillStyle = glass; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,243,214,0.42)'; ctx.lineWidth = 1;
  for (let i = 0; i < 9; i += 1) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 8;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7)); ctx.lineTo(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2)); ctx.stroke();
  }
  if (kind === 'attitude') {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 5, 0, Math.PI * 2); ctx.clip(); ctx.translate(x, y); ctx.rotate(-value * 0.5);
    ctx.fillStyle = '#3c8caa'; ctx.fillRect(-r, -r, r * 2, r); ctx.fillStyle = '#9b5c4d'; ctx.fillRect(-r, 0, r * 2, r);
    ctx.strokeStyle = PALETTE.cream; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = PALETTE.amber; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 15, y); ctx.lineTo(x - 5, y); ctx.lineTo(x, y + 5); ctx.lineTo(x + 5, y); ctx.lineTo(x + 15, y); ctx.stroke();
  } else {
    const angle = Math.PI * 0.75 + Math.max(0, Math.min(1, value)) * Math.PI * 1.5;
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(angle) * (r - 10), y + Math.sin(angle) * (r - 10)); ctx.stroke();
    ctx.fillStyle = PALETTE.cream; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  }
  label(ctx, title, x, y + r + 15, PALETTE.muted, 9, 'center');
  label(ctx, display, x, y + 5, PALETTE.cream, 9, 'center');
}
function flightInstruments(ctx, state) {
  const p = state.plane;
  panel(ctx, 282, 588, 716, 112, PALETTE.line);
  gauge(ctx, 356, 636, 35, 'ATT', p.roll, '', PALETTE.cyan, 'attitude');
  gauge(ctx, 486, 636, 35, 'V/S', (p.verticalSpeed + 60) / 120, (p.verticalSpeed >= 0 ? '+' : '') + Math.round(p.verticalSpeed), PALETTE.cyan);
  gauge(ctx, 616, 636, 35, 'FUEL', p.fuel / 100, Math.round(p.fuel) + '%', PALETTE.amber);
  gauge(ctx, 746, 636, 35, 'HULL', p.hull / 100, Math.round(p.hull) + '%', p.hull < 35 ? PALETTE.coral : PALETTE.cyan);
  gauge(ctx, 876, 636, 35, 'PWR', p.throttle, Math.round(p.throttle * 100) + '%', PALETTE.amber);
  label(ctx, 'FLIGHT DIRECTOR  ·  MANUAL', 640, 692, PALETTE.muted, 9, 'center');
}
function speedAltitude(ctx, state) {
  const p = state.plane;
  panel(ctx, 22, 566, 230, 134, PALETTE.cyan);
  label(ctx, 'AIRSPEED  //  KNOTS', 40, 590, PALETTE.muted, 11);
  label(ctx, formatNumber(p.speed), 40, 642, PALETTE.cream, 44);
  label(ctx, 'KT', 176, 640, PALETTE.cyan, 15);
  label(ctx, 'THROTTLE', 40, 670, PALETTE.muted, 10); bar(ctx, 118, 662, 110, p.throttle * 100, PALETTE.amber);
  label(ctx, Math.round(p.throttle * 100) + '%', 40, 690, PALETTE.amber, 11);
  panel(ctx, 1028, 566, 230, 134, PALETTE.cyan);
  label(ctx, 'ALTITUDE  //  FEET', 1046, 590, PALETTE.muted, 11);
  label(ctx, String(Math.round(p.y * 15)).padStart(4, '0'), 1046, 642, PALETTE.cream, 40);
  label(ctx, 'FT', 1190, 640, PALETTE.cyan, 15);
  label(ctx, 'V/S ' + (p.verticalSpeed >= 0 ? '+' : '') + Math.round(p.verticalSpeed) + ' FPM', 1046, 670, PALETTE.muted, 10);
  label(ctx, state.phase === 'landing' ? 'RUNWAY 09  ·  ' + (p.gear ? 'GEAR DOWN' : 'GEAR UP') : 'FIELD ELEV  240 FT', 1046, 690, state.phase === 'landing' ? PALETTE.amber : PALETTE.muted, 9);
}
function banner(ctx, state) {
  if (state.messageTime <= 0 || state.screen === SCREEN.START || state.screen === SCREEN.WIN || state.screen === SCREEN.OVER) return;
  panel(ctx, 386, 102, 508, 36, state.hitFlash > 0 ? PALETTE.coral : PALETTE.line);
  label(ctx, state.message, 640, 125, PALETTE.cream, 12, 'center');
}
function floaters(ctx, state) {
  state.floaters.forEach((f, i) => {
    ctx.globalAlpha = Math.min(1, f.life); label(ctx, f.text, 948, 282 + i * 28 - (1.8 - f.life) * 18, f.color, 18, 'center'); ctx.globalAlpha = 1;
  });
}
function titleOverlay(ctx, state) {
  if (state.screen !== SCREEN.START) return;
  panel(ctx, 330, 108, 620, 142, PALETTE.amber);
  label(ctx, 'N O R T H S T A R   P O S T', 640, 148, PALETTE.cream, 30, 'center');
  label(ctx, 'A L P I N E   C O U R I E R   F L I G H T', 640, 174, PALETTE.amber, 12, 'center');
  label(ctx, '03 GATES   ·   CARGO DROP   ·   RUNWAY 09', 640, 202, PALETTE.cyan, 13, 'center');
  label(ctx, 'MOUSE / ARROWS TO STEER   ·   W/S THROTTLE   ·   SPACE BRAKE', 640, 224, PALETTE.muted, 10, 'center');
  label(ctx, 'ENTER OR CLICK TO LAUNCH', 640, 244, PALETTE.cream, 12, 'center');
}
function endOverlay(ctx, state) {
  if (state.screen !== SCREEN.WIN && state.screen !== SCREEN.OVER) return;
  const won = state.screen === SCREEN.WIN;
  panel(ctx, 350, 108, 580, 142, won ? PALETTE.cyan : PALETTE.coral);
  label(ctx, won ? 'S O R T I E   C O M P L E T E' : 'S O R T I E   L O S T', 640, 148, won ? PALETTE.cream : PALETTE.coral, 25, 'center');
  label(ctx, state.reason, 640, 178, PALETTE.amber, 13, 'center');
  label(ctx, 'SCORE  ' + String(state.score).padStart(5, '0') + '   ·   TIME  ' + state.elapsed.toFixed(1) + ' S', 640, 204, PALETTE.cream, 14, 'center');
  label(ctx, won ? 'CLEAN FLYING. FULL COURIER. HOME SAFE.' : 'PRESS R TO FLY AGAIN', 640, 230, PALETTE.muted, 11, 'center');
}
export function drawHud(ctx, state, width, height) {
  missionPanel(ctx, state); aircraftPanel(ctx, state); headingTape(ctx, state);
  speedAltitude(ctx, state); flightInstruments(ctx, state); banner(ctx, state); floaters(ctx, state);
  titleOverlay(ctx, state); endOverlay(ctx, state);
  if (state.screen === SCREEN.PAUSED) {
    panel(ctx, 490, 280, 300, 74, PALETTE.amber); label(ctx, 'PAUSED // P TO RESUME', 640, 325, PALETTE.cream, 16, 'center');
  }
}
