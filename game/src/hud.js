// Flown instruments, mission status, threat telemetry and result overlays.
import { FLIGHT, FONT, MONO, RUNWAY } from './config.js';
import { clamp } from './camera.js';
import { bar, label, panel, rounded } from './paint.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

function gauge(ctx, x, y, radius, value, max, title, unit, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(3,16,28,0.9)';
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(141,244,229,0.28)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, radius - 6, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * clamp(value / max, 0, 1)); ctx.stroke();
  for (let i = 0; i < 7; i += 1) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 6;
    ctx.strokeStyle = 'rgba(216,255,241,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * (radius - 12), Math.sin(a) * (radius - 12)); ctx.lineTo(Math.cos(a) * (radius - 7), Math.sin(a) * (radius - 7)); ctx.stroke();
  }
  label(ctx, String(Math.round(value)), 0, 7, 22, '#f3f0d8', 'center', '800', MONO);
  label(ctx, title, 0, radius + 17, 10, '#8fb9bd', 'center', '700', MONO);
  label(ctx, unit, 0, radius + 30, 9, '#8fb9bd', 'center', '400', MONO);
  ctx.restore();
}

function headingName(heading) {
  const degrees = (heading * 180 / Math.PI + 360) % 360;
  const names = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return names[Math.round(degrees / 45) % 8] + ' ' + String(Math.round(degrees)).padStart(3, '0') + '°';
}

export function drawHud(ctx, state, best) {
  const p = state.plane;
  ctx.fillStyle = 'rgba(5,17,31,0.72)'; ctx.fillRect(0, 0, 1280, 70);
  ctx.fillStyle = '#8df4e5'; ctx.fillRect(24, 18, 4, 34);
  label(ctx, 'NIMBUS VEIL', 40, 39, 24, '#f3f0d8', 'left', '800', MONO);
  label(ctx, 'STORM RELIEF COURIER  //  SORTIE 07', 40, 57, 11, '#8fb9bd', 'left', '700', MONO);
  label(ctx, 'HDG', 640, 20, 10, '#8fb9bd', 'center', '700', MONO);
  label(ctx, headingName(p.heading), 640, 48, 25, '#f3f0d8', 'center', '800', MONO);
  label(ctx, 'SCORE', 1000, 20, 10, '#8fb9bd', 'left', '700', MONO);
  label(ctx, String(state.score).padStart(5, '0'), 1000, 49, 25, '#ffca7a', 'left', '800', MONO);
  label(ctx, 'T+' + state.elapsed.toFixed(1) + '  /  ' + Math.ceil(state.timeLeft) + 'S', 1250, 47, 13, '#d8fff1', 'right', '700', MONO);

  panel(ctx, 24, 86, 270, 220, 'MISSION // STORM RELIEF');
  label(ctx, state.missionComplete ? 'RETURN TO RUNWAY 27' : 'RECOVER THREE RELAYS', 40, 139, 16, '#f3f0d8', 'left', '800', MONO);
  for (let i = 0; i < state.beacons.length; i += 1) {
    const b = state.beacons[i];
    const y = 169 + i * 30;
    ctx.fillStyle = b.collected ? '#8df4e5' : (i === state.beaconIndex ? '#ffca7a' : '#49656d');
    ctx.beginPath(); ctx.arc(46, y - 4, 6, 0, Math.PI * 2); ctx.fill();
    label(ctx, '0' + (i + 1) + '  ' + (b.collected ? 'SECURED' : i === state.beaconIndex ? 'SIGNAL ACTIVE' : 'AWAITING'), 62, y, 13, b.collected ? '#8df4e5' : '#c3d7d2', 'left', '700', MONO);
  }
  const target = state.beacons[Math.min(state.beaconIndex, state.beacons.length - 1)];
  const distance = Math.round(Math.hypot(p.x - target.x, p.y - target.y, p.z - target.z));
  label(ctx, state.missionComplete ? 'RUNWAY 27  ·  ' + Math.max(0, Math.round(RUNWAY.start - p.z)) + ' M' : 'NEXT  ·  ' + distance + ' M', 40, 270, 14, '#ffca7a', 'left', '800', MONO);
  label(ctx, state.missionComplete ? 'SPEED ≤100 · SINK ≤18' : 'HOLD E WITHIN 190 M', 40, 294, 12, state.missionComplete ? '#8df4e5' : '#d8fff1', 'left', '700', MONO);
  if (target && target.progress > 0) bar(ctx, 40, 303, 238, target.progress, '#8df4e5');

  panel(ctx, 986, 86, 270, 238, 'FLIGHT SYSTEMS');
  label(ctx, 'AIRSPEED', 1004, 141, 11, '#8fb9bd', 'left', '700', MONO);
  label(ctx, String(Math.round(p.speed)), 1004, 176, 34, '#f3f0d8', 'left', '800', MONO);
  label(ctx, 'KT', 1084, 175, 13, '#8fb9bd', 'left', '700', MONO);
  label(ctx, 'ALTITUDE', 1164, 141, 11, '#8fb9bd', 'left', '700', MONO);
  label(ctx, String(Math.round(p.y)), 1164, 176, 34, '#f3f0d8', 'left', '800', MONO);
  label(ctx, 'M', 1234, 175, 13, '#8fb9bd', 'left', '700', MONO);
  label(ctx, 'FUEL', 1004, 207, 12, '#8fb9bd', 'left', '700', MONO);
  label(ctx, Math.ceil(p.fuel) + '%', 1238, 207, 12, p.fuel < 20 ? '#ff8b75' : '#d8fff1', 'right', '800', MONO);
  bar(ctx, 1004, 216, 234, p.fuel / FLIGHT.maxFuel, p.fuel < 20 ? '#ff8b75' : '#ffca7a');
  label(ctx, 'HULL', 1004, 246, 12, '#8fb9bd', 'left', '700', MONO);
  label(ctx, Math.ceil(p.hull) + '%', 1238, 246, 12, p.hull < 45 ? '#ff8b75' : '#d8fff1', 'right', '800', MONO);
  bar(ctx, 1004, 255, 234, p.hull / FLIGHT.maxHull, p.hull < 45 ? '#ff8b75' : '#8df4e5');
  label(ctx, 'THROTTLE', 1004, 285, 12, '#8fb9bd', 'left', '700', MONO);
  label(ctx, Math.round(p.throttle * 100) + '%', 1238, 285, 12, '#d8fff1', 'right', '800', MONO);
  bar(ctx, 1004, 294, 234, p.throttle, '#e87c5f');

  panel(ctx, 24, 548, 270, 140, 'THREAT // RAZOR', '#ff9a7d');
  label(ctx, state.interceptor.down ? 'DISABLED' : state.interceptor.mode + ' · 700 MS CYCLE', 40, 599, 15, state.interceptor.down ? '#8df4e5' : '#ffb08e', 'left', '800', MONO);
  bar(ctx, 40, 612, 238, state.interceptor.hp / 100, '#ff8b75');
  label(ctx, 'Q  DECOY · 6 FUEL', 40, 648, 12, state.decoyReady ? '#d8fff1' : '#8fb9bd', 'left', '700', MONO);
  label(ctx, state.decoyReady ? 'READY' : 'RECHARGING', 278, 648, 11, state.decoyReady ? '#8df4e5' : '#ffca7a', 'right', '800', MONO);
  label(ctx, 'F / CLICK  FIRE     E  RECOVER', 40, 673, 11, '#d8fff1', 'left', '700', MONO);

  panel(ctx, 316, 576, 648, 112, 'FLIGHT INSTRUMENTS');
  gauge(ctx, 390, 628, 35, p.speed, FLIGHT.maxSpeed, 'SPEED', 'KT', p.speed > FLIGHT.landingSpeed && state.missionComplete ? '#ff8b75' : '#8df4e5');
  gauge(ctx, 550, 628, 35, p.y, 380, 'ALT', 'M', '#8df4e5');
  gauge(ctx, 710, 628, 35, Math.abs(p.vy), 30, 'V/S', 'M/S', state.missionComplete && Math.abs(p.vy) > FLIGHT.landingSink ? '#ff8b75' : '#ffca7a');
  gauge(ctx, 870, 628, 35, (p.heading * 180 / Math.PI + 360) % 360, 360, 'HEADING', headingName(p.heading), '#8df4e5');
  label(ctx, 'P ' + p.pitch.toFixed(2) + '  R ' + p.roll.toFixed(2) + '  WIND ' + state.crosswind.toFixed(1), 940, 625, 11, '#8fb9bd', 'left', '700', MONO);
  label(ctx, p.stall ? 'STALL' : state.missionComplete ? 'LANDING' : 'STABLE', 940, 649, 12, p.stall ? '#ff8b75' : '#8df4e5', 'left', '800', MONO);
  label(ctx, 'BEST ' + String(best).padStart(5, '0'), 940, 671, 10, '#8fb9bd', 'left', '700', MONO);

  panel(ctx, 986, 548, 270, 140, 'PILOT CONTROLS');
  label(ctx, 'W / S   THROTTLE', 1004, 599, 12, '#d8fff1', 'left', '700', MONO);
  label(ctx, 'A / D   BANK · MOUSE STEERS', 1004, 623, 12, '#d8fff1', 'left', '700', MONO);
  label(ctx, 'I / K   PITCH', 1004, 647, 12, '#d8fff1', 'left', '700', MONO);
  label(ctx, 'P / ESC PAUSE    R RESTART', 1004, 671, 11, '#8fb9bd', 'left', '700', MONO);

  if (state.bannerTimer > 0 && state.screen === SCREEN_PLAY) {
    rounded(ctx, 396, 84, 488, 65, 9); ctx.fillStyle = 'rgba(7,20,38,0.88)'; ctx.fill();
    ctx.strokeStyle = 'rgba(141,244,229,0.35)'; ctx.stroke();
    label(ctx, state.banner, 640, 113, 18, '#ffca7a', 'center', '800', MONO);
    label(ctx, state.bannerSub, 640, 137, 12, '#d8fff1', 'center', '700', MONO);
  }
  if (state.noticeTimer > 0 && state.screen === SCREEN_PLAY) {
    label(ctx, state.notice, 640, 552, 13, '#ffca7a', 'center', '800', MONO);
  }
  if (state.hitFlash > 0) {
    ctx.fillStyle = 'rgba(255,75,65,' + (state.hitFlash * 0.8) + ')'; ctx.fillRect(0, 0, 1280, 720);
  }
}

export function drawTitle(ctx) {
  rounded(ctx, 46, 164, 390, 292, 12); ctx.fillStyle = 'rgba(6,22,36,0.94)'; ctx.fill();
  ctx.strokeStyle = '#79e2e7'; ctx.lineWidth = 1.5; ctx.stroke();
  label(ctx, 'A STORM PATROL', 70, 198, 12, '#8df4e5', 'left', '700', MONO);
  label(ctx, 'NIMBUS', 70, 254, 44, '#f3f0d8', 'left', '800', MONO);
  label(ctx, 'VEIL', 70, 300, 44, '#f3f0d8', 'left', '800', MONO);
  label(ctx, 'STORM RELIEF COURIER', 70, 330, 14, '#ffca7a', 'left', '800', MONO);
  label(ctx, 'Three relays. One closing storm.', 70, 362, 14, '#d8fff1', 'left', '400', FONT);
  label(ctx, 'Recover the signals, evade the razor,', 70, 384, 14, '#d8fff1', 'left', '400', FONT);
  label(ctx, 'then bring the courier down on 27.', 70, 406, 14, '#d8fff1', 'left', '400', FONT);
  rounded(ctx, 70, 424, 330, 42, 5); ctx.fillStyle = '#e87c5f'; ctx.fill();
  label(ctx, 'ENTER / CLICK · LAUNCH', 235, 451, 14, '#102b46', 'center', '800', MONO);
}

export function drawResult(ctx, state) {
  const win = state.screen === SCREEN_WIN;
  rounded(ctx, 42, 158, 390, 304, 12); ctx.fillStyle = 'rgba(6,22,36,0.94)'; ctx.fill();
  ctx.strokeStyle = win ? '#8df4e5' : '#ff8b75'; ctx.lineWidth = 1.5; ctx.stroke();
  label(ctx, win ? 'SORTIE COMPLETE' : 'SORTIE ENDED', 66, 192, 12, win ? '#8df4e5' : '#ff8b75', 'left', '700', MONO);
  label(ctx, win ? 'RELIEF' : 'NIMBUS', 66, 246, 40, '#f3f0d8', 'left', '800', MONO);
  label(ctx, win ? 'COMPLETE' : 'VEIL', 66, 290, 40, '#f3f0d8', 'left', '800', MONO);
  if (win) {
    label(ctx, 'LANDING GRADE', 66, 326, 11, '#8fb9bd', 'left', '700', MONO);
    label(ctx, state.landingGrade, 66, 372, 46, '#ffca7a', 'left', '800', MONO);
    label(ctx, 'TOUCHDOWN ' + state.landingSink.toFixed(1) + ' M/S', 142, 354, 12, '#d8fff1', 'left', '700', MONO);
    label(ctx, 'HULL ' + Math.round(state.plane.hull) + '% · FUEL ' + Math.round(state.plane.fuel) + '%', 142, 376, 12, '#d8fff1', 'left', '700', MONO);
  } else {
    label(ctx, state.overReason, 66, 340, 13, '#ffb08e', 'left', '700', MONO);
    label(ctx, 'CHECK SPEED, SINK AND HEADING', 66, 366, 11, '#d8fff1', 'left', '700', MONO);
  }
  label(ctx, 'SCORE ' + String(state.score).padStart(5, '0'), 66, 408, 16, '#ffca7a', 'left', '800', MONO);
  rounded(ctx, 66, 424, 330, 40, 5); ctx.fillStyle = win ? '#8df4e5' : '#e87c5f'; ctx.fill();
  label(ctx, 'R / ENTER · FLY AGAIN', 231, 450, 13, '#102b46', 'center', '800', MONO);
}

export function drawPause(ctx) {
  rounded(ctx, 465, 294, 350, 112, 10); ctx.fillStyle = 'rgba(6,22,36,0.94)'; ctx.fill();
  ctx.strokeStyle = '#79e2e7'; ctx.stroke();
  label(ctx, 'PAUSED', 640, 340, 30, '#f3f0d8', 'center', '800', MONO);
  label(ctx, 'P / ESC OR CLICK TO RESUME', 640, 374, 13, '#8df4e5', 'center', '700', MONO);
}
