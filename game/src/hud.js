import { FIELD, PALETTE, RUNWAY, SCREEN } from './config.js';
import { formatNumber, wrapAngle } from './random.js';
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
  ctx.fillStyle = '#253249'; ctx.fillRect(x, y, w, 8);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, value / 100)), 8);
  ctx.strokeStyle = '#8b7c78'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 7);
}
function gauge(ctx, x, y, radius, name, value, max, unit, color) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(8,18,31,0.9)'; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8b7c78'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.beginPath();
  ctx.arc(0, 0, radius - 6, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * Math.max(0, Math.min(1, value / max))); ctx.stroke();
  for (let i = 0; i <= 8; i += 1) {
    const a = Math.PI * 0.75 + Math.PI * 1.5 * i / 8;
    ctx.strokeStyle = '#d7b98c'; ctx.lineWidth = 1; ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (radius - 11), Math.sin(a) * (radius - 11));
    ctx.lineTo(Math.cos(a) * (radius - 5), Math.sin(a) * (radius - 5)); ctx.stroke();
  }
  const angle = Math.PI * 0.75 + Math.PI * 1.5 * Math.max(0, Math.min(1, value / max));
  ctx.strokeStyle = '#fff1d2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(angle) * (radius - 17), Math.sin(angle) * (radius - 17)); ctx.stroke();
  ctx.fillStyle = '#fff1d2'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  label(ctx, name, 0, radius + 16, '#c5b9ad', 10, 'center');
  label(ctx, Math.round(value) + unit, 0, 5, '#fff1d2', 11, 'center'); ctx.restore();
}
function headingTape(ctx, state) {
  const heading = wrapAngle(state.plane.heading);
  panel(ctx, 440, 18, 400, 50, '#d79b62');
  ctx.save(); ctx.beginPath(); ctx.rect(448, 22, 384, 40); ctx.clip();
  for (let i = -6; i <= 6; i += 1) {
    const value = Math.round(heading / 10) * 10 + i * 10;
    const x = 640 + (value - heading) * 5;
    ctx.strokeStyle = '#d79b62'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 25); ctx.lineTo(x, 34); ctx.stroke();
    label(ctx, String((value + 360) % 360).padStart(3, '0'), x, 49, '#d7b98c', 10, 'center');
  }
  ctx.restore();
  ctx.fillStyle = '#ffc56e'; ctx.beginPath(); ctx.moveTo(640, 22); ctx.lineTo(634, 32); ctx.lineTo(646, 32); ctx.closePath(); ctx.fill();
  label(ctx, String(Math.round(heading)).padStart(3, '0') + '°', 640, 61, '#fff1d2', 17, 'center');
  label(ctx, 'HDG', 456, 49, '#77e0d1', 11);
}
function missionPanel(ctx, state) {
  panel(ctx, 22, 20, 310, 154, '#77e0d1');
  label(ctx, 'SURVEY 01 // SUNSET CANYON', 38, 43, '#77e0d1', 12);
  label(ctx, 'AURELIA S-2  ·  SOLAR RECON', 38, 63, '#fff1d2', 12);
  const phase = state.phase === 'gates' ? 'FLY THE THREE SURVEY GATES' : state.phase === 'scan' ? 'LOW-PASS THE HELIOSTAT ARRAY' : 'LAND ON RUNWAY 27';
  label(ctx, phase, 38, 88, '#ffc56e', 11);
  label(ctx, 'GATES', 38, 115, '#b7c6c9', 10);
  label(ctx, String(state.gatesCleared).padStart(2, '0') + ' / 03', 112, 115, '#fff1d2', 13);
  bar(ctx, 176, 107, 132, state.gatesCleared / 3 * 100, '#77e0d1');
  label(ctx, 'SCAN', 38, 140, '#b7c6c9', 10);
  bar(ctx, 92, 132, 216, state.photoProgress * 100, '#ffc56e');
  label(ctx, Math.round(state.photoProgress * 100) + '%', 270, 153, '#fff1d2', 10, 'right');
  label(ctx, 'T+' + String(Math.floor(state.elapsed)).padStart(3, '0') + '  /  ' + String(Math.ceil(state.timeLeft)).padStart(3, '0') + ' S', 38, 163, '#d7b98c', 10);
}
function aircraftPanel(ctx, state) {
  panel(ctx, 1000, 20, 258, 154, '#e87561');
  drawAircraftIcon(ctx, 1030, 60, 0.55, state.plane.hull);
  label(ctx, 'AIRFRAME // AURELIA S-2', 1070, 43, '#ff9b78', 11);
  label(ctx, 'HULL', 1070, 70, '#b7c6c9', 10); label(ctx, Math.round(state.plane.hull) + '%', 1238, 70, '#fff1d2', 11, 'right');
  bar(ctx, 1070, 78, 168, state.plane.hull, state.plane.hull < 50 ? '#ff8b68' : '#77e0d1');
  label(ctx, 'FUEL', 1070, 105, '#b7c6c9', 10); label(ctx, Math.round(state.plane.fuel) + '%', 1238, 105, '#fff1d2', 11, 'right');
  bar(ctx, 1070, 113, 168, state.plane.fuel, '#ffc56e');
  label(ctx, 'SURVEY POD  18 KG', 1070, 143, '#d7b98c', 10);
  label(ctx, 'WIND 06 KT  ·  CHASE', 1070, 161, '#b7c6c9', 10);
}
function flightInstruments(ctx, state) {
  const p = state.plane;
  panel(ctx, 22, 556, 254, 142, '#ffc56e');
  label(ctx, 'AIRSPEED // KNOTS', 40, 582, '#ffc56e', 11);
  label(ctx, String(Math.round(p.speed)).padStart(3, '0'), 40, 632, '#fff1d2', 42);
  label(ctx, 'KT', 176, 630, '#ffc56e', 16);
  label(ctx, 'THROTTLE', 40, 661, '#b7c6c9', 10);
  bar(ctx, 124, 653, 132, p.throttle * 100, '#ffc56e');
  label(ctx, Math.round(p.throttle * 100) + '%', 40, 682, '#d7b98c', 10);
  panel(ctx, 1004, 556, 254, 142, '#77e0d1');
  label(ctx, 'ALTITUDE // FEET', 1022, 582, '#77e0d1', 11);
  label(ctx, (Math.round(800 + p.y * 8)).toLocaleString('en-US'), 1022, 632, '#fff1d2', 36);
  label(ctx, 'FT', 1198, 630, '#77e0d1', 16);
  label(ctx, 'V/S ' + (p.verticalSpeed >= 0 ? '+' : '') + Math.round(p.verticalSpeed * 10) + ' FPM', 1022, 661, '#b7c6c9', 11);
  label(ctx, 'RUNWAY 27  ·  ' + (state.phase === 'landing' ? 'CLEARED' : 'STANDBY'), 1022, 682, '#d7b98c', 10);
  gauge(ctx, 392, 632, 43, 'ATT', Math.abs(p.roll) * 100, 100, '°', '#e87561');
  gauge(ctx, 512, 632, 43, 'V/S', Math.abs(p.verticalSpeed), 100, '', '#ffc56e');
  gauge(ctx, 632, 632, 43, 'FUEL', p.fuel, 100, '%', '#ffc56e');
  gauge(ctx, 752, 632, 43, 'HULL', p.hull, 100, '%', '#77e0d1');
  gauge(ctx, 872, 632, 43, 'PWR', p.throttle * 100, 100, '%', '#e87561');
}
function banner(ctx, state) {
  if (!state.message || state.messageTime <= 0 || state.screen !== SCREEN.PLAY) return;
  const width = Math.min(720, Math.max(420, state.message.length * 8 + 50));
  panel(ctx, 640 - width / 2, 86, width, 38, '#ffc56e');
  label(ctx, state.message, 640, 111, '#fff1d2', 13, 'center');
}
function titleOverlay(ctx, state) {
  if (state.screen !== SCREEN.START) return;
  panel(ctx, 356, 142, 568, 202, '#ffc56e');
  label(ctx, 'SOLSTICE RUN', 640, 190, '#fff1d2', 32, 'center');
  label(ctx, 'A SUNSET SURVEY FLIGHT', 640, 218, '#ffc56e', 13, 'center');
  label(ctx, '03 GATES   →   SOLAR SCAN   →   RUNWAY 27', 640, 254, '#77e0d1', 14, 'center');
  label(ctx, 'MOUSE / ARROWS TO STEER   ·   W/S THROTTLE   ·   SPACE AIRBRAKE', 640, 285, '#d7b98c', 11, 'center');
  label(ctx, 'ENTER OR CLICK TO LAUNCH', 640, 320, '#fff1d2', 15, 'center');
}
function endOverlay(ctx, state) {
  if (state.screen !== SCREEN.WIN && state.screen !== SCREEN.OVER) return;
  const won = state.screen === SCREEN.WIN;
  panel(ctx, 366, 142, 548, 214, won ? '#77e0d1' : '#ff8b68');
  label(ctx, won ? 'TOUCHDOWN' : 'SORTIE ENDED', 640, 190, won ? '#77e0d1' : '#ff8b68', 30, 'center');
  label(ctx, state.reason, 640, 224, '#fff1d2', 14, 'center');
  label(ctx, 'SCORE  ' + String(state.score).padStart(5, '0') + '   ·   TIME  ' + state.elapsed.toFixed(1) + ' S', 640, 260, '#ffc56e', 14, 'center');
  label(ctx, won ? 'SURVEY COMPLETE // ' + state.landingQuality + ' LANDING' : 'PRESS R TO FLY AGAIN', 640, 292, '#d7b98c', 12, 'center');
  label(ctx, 'ENTER OR CLICK FOR A NEW SORTIE', 640, 326, '#fff1d2', 12, 'center');
}
export function drawHud(ctx, state, width, height) {
  missionPanel(ctx, state);
  aircraftPanel(ctx, state);
  headingTape(ctx, state);
  flightInstruments(ctx, state);
  banner(ctx, state);
  titleOverlay(ctx, state);
  endOverlay(ctx, state);
  if (state.screen === SCREEN.PAUSED) {
    panel(ctx, 490, 280, 300, 74, '#ffc56e');
    label(ctx, 'PAUSED // P TO RESUME', 640, 325, '#fff1d2', 16, 'center');
  }
}