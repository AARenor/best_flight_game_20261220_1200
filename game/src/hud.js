// Flown instruments, water/fuel/hull status, fire telemetry and result overlays.
import { FIRE, FLIGHT, FONT, MONO, RUNWAY } from './config.js';
import { clamp } from './camera.js';
import { bar, label, panel, rounded } from './paint.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

function gauge(ctx, x, y, radius, value, max, title, unit, color) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(3,16,28,0.9)';
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(103,232,249,0.3)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, radius - 6, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * clamp(value / max, 0, 1)); ctx.stroke();
  for (let i = 0; i < 7; i += 1) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 6;
    ctx.strokeStyle = 'rgba(255,241,214,0.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * (radius - 12), Math.sin(a) * (radius - 12)); ctx.lineTo(Math.cos(a) * (radius - 7), Math.sin(a) * (radius - 7)); ctx.stroke();
  }
  label(ctx, String(Math.round(value)), 0, 7, 22, '#fff1d6', 'center', '800', MONO);
  label(ctx, title, 0, radius + 17, 10, '#a9c7c5', 'center', '700', MONO);
  label(ctx, unit, 0, radius + 30, 9, '#a9c7c5', 'center', '400', MONO);
  ctx.restore();
}

function headingName(heading) {
  const degrees = (heading * 180 / Math.PI + 360) % 360;
  const names = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return names[Math.round(degrees / 45) % 8] + ' ' + String(Math.round(degrees)).padStart(3, '0') + '°';
}

export function drawHud(ctx, state, best) {
  const p = state.plane;
  ctx.fillStyle = 'rgba(5,17,31,0.76)'; ctx.fillRect(0, 0, 1280, 70);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(24, 18, 4, 34);
  label(ctx, 'FIREBREAK', 40, 39, 24, '#fff1d6', 'left', '800', MONO);
  label(ctx, 'CANYON AIR TANKER  //  SORTIE 03', 40, 57, 11, '#a9c7c5', 'left', '700', MONO);
  label(ctx, 'HDG', 640, 20, 10, '#a9c7c5', 'center', '700', MONO);
  label(ctx, headingName(p.heading), 640, 48, 25, '#fff1d6', 'center', '800', MONO);
  label(ctx, 'SCORE', 1000, 20, 10, '#a9c7c5', 'left', '700', MONO);
  label(ctx, String(state.score).padStart(5, '0'), 1000, 49, 25, '#ffd166', 'left', '800', MONO);
  label(ctx, 'T+' + state.elapsed.toFixed(1) + '  /  ' + Math.ceil(state.timeLeft) + 'S', 1250, 47, 13, '#fff1d6', 'right', '700', MONO);

  panel(ctx, 24, 86, 270, 220, 'MISSION // FIREBREAK', '#ffd166');
  label(ctx, state.missionComplete ? 'RETURN TO RUNWAY 27' : 'CONTAIN THREE FIRE FRONTS', 40, 139, 15, '#fff1d6', 'left', '800', MONO);
  for (let i = 0; i < state.fires.length; i += 1) {
    const fire = state.fires[i];
    const y = 169 + i * 30;
    ctx.fillStyle = fire.collected ? '#67e8f9' : i === state.fireIndex ? '#ffd166' : '#6b5b58';
    ctx.beginPath(); ctx.arc(46, y - 4, 6, 0, Math.PI * 2); ctx.fill();
    label(ctx, '0' + (i + 1) + '  ' + (fire.collected ? 'CONTAINED' : i === state.fireIndex ? 'BURNING' : 'WAITING'), 62, y, 13, fire.collected ? '#67e8f9' : '#ead7c2', 'left', '700', MONO);
  }
  const target = state.fires[Math.min(state.fireIndex, state.fires.length - 1)];
  const distance = state.missionComplete ? Math.max(0, Math.round(RUNWAY.start - p.z)) : Math.round(Math.hypot(p.x - target.x, p.y - target.y, p.z - target.z));
  label(ctx, state.missionComplete ? 'RUNWAY 27  ·  ' + distance + ' M' : 'NEXT FIRE  ·  ' + distance + ' M', 40, 270, 14, '#ffd166', 'left', '800', MONO);
  const instruction = state.scooping ? 'SCOOPING · KEEP WINGS LEVEL' : state.missionComplete ? 'SPEED ≤100 · SINK ≤18' : p.water < FLIGHT.dropCost ? 'LOW WATER · SCOOP BELOW 58 M' : 'HOLD E WITHIN 190 M';
  label(ctx, instruction, 40, 294, 11, state.scooping ? '#67e8f9' : '#fff1d6', 'left', '700', MONO);
  if (target && target.progress > 0) bar(ctx, 40, 303, 238, target.progress, '#67e8f9');

  panel(ctx, 986, 86, 270, 250, 'FLIGHT SYSTEMS', '#67e8f9');
  label(ctx, 'AIRSPEED', 1004, 141, 11, '#a9c7c5', 'left', '700', MONO);
  label(ctx, String(Math.round(p.speed)), 1004, 176, 34, '#fff1d6', 'left', '800', MONO);
  label(ctx, 'KT', 1084, 175, 13, '#a9c7c5', 'left', '700', MONO);
  label(ctx, 'ALTITUDE', 1164, 141, 11, '#a9c7c5', 'left', '700', MONO);
  label(ctx, String(Math.round(p.y)), 1164, 176, 34, '#fff1d6', 'left', '800', MONO);
  label(ctx, 'M', 1234, 175, 13, '#a9c7c5', 'left', '700', MONO);
  label(ctx, 'FUEL', 1004, 207, 12, '#a9c7c5', 'left', '700', MONO);
  label(ctx, Math.ceil(p.fuel) + '%', 1238, 207, 12, p.fuel < 20 ? '#ff8b75' : '#fff1d6', 'right', '800', MONO);
  bar(ctx, 1004, 216, 234, p.fuel / FLIGHT.maxFuel, p.fuel < 20 ? '#ff8b75' : '#ffd166');
  label(ctx, 'WATER', 1004, 240, 12, '#a9c7c5', 'left', '700', MONO);
  label(ctx, Math.ceil(p.water) + '%', 1238, 240, 12, p.water < FLIGHT.dropCost ? '#ff8b75' : '#67e8f9', 'right', '800', MONO);
  bar(ctx, 1004, 249, 234, p.water / FLIGHT.maxWater, p.water < FLIGHT.dropCost ? '#ff8b75' : '#67e8f9');
  label(ctx, 'HULL', 1004, 273, 12, '#a9c7c5', 'left', '700', MONO);
  label(ctx, Math.ceil(p.hull) + '%', 1238, 273, 12, p.hull < 45 ? '#ff8b75' : '#fff1d6', 'right', '800', MONO);
  bar(ctx, 1004, 282, 234, p.hull / FLIGHT.maxHull, p.hull < 45 ? '#ff8b75' : '#2a9d8f');
  label(ctx, 'THROTTLE', 1004, 306, 12, '#a9c7c5', 'left', '700', MONO);
  label(ctx, Math.round(p.throttle * 100) + '%', 1238, 306, 12, '#fff1d6', 'right', '800', MONO);
  bar(ctx, 1004, 315, 234, p.throttle, '#e76f51');

  panel(ctx, 24, 548, 270, 140, 'FIRE WEATHER // 700 MS', '#ff8b75');
  label(ctx, state.missionComplete ? 'CLEAR · LINE CONTAINED' : state.hazard.mode + ' · 700 MS FLARE', 40, 599, 13, state.missionComplete ? '#67e8f9' : '#ffb08e', 'left', '800', MONO);
  bar(ctx, 40, 612, 238, state.missionComplete ? 0 : clamp(1 - state.hazard.distance / FIRE.range, 0, 1), '#ff6b4a');
  label(ctx, 'Q  WATER CURTAIN · 8 WATER', 40, 648, 11, state.curtainReady ? '#fff1d6' : '#a9c7c5', 'left', '700', MONO);
  label(ctx, state.curtainReady ? 'READY' : 'RECHARGING', 278, 648, 11, state.curtainReady ? '#67e8f9' : '#ffd166', 'right', '800', MONO);
  label(ctx, 'E / CLICK  DROP · LOW PASS SCOOPS', 40, 673, 10, '#fff1d6', 'left', '700', MONO);

  panel(ctx, 316, 576, 648, 112, 'FLIGHT INSTRUMENTS', '#67e8f9');
  gauge(ctx, 390, 628, 35, p.speed, FLIGHT.maxSpeed, 'SPEED', 'KT', p.speed > FLIGHT.landingSpeed && state.missionComplete ? '#ff8b75' : '#67e8f9');
  gauge(ctx, 550, 628, 35, p.y, 380, 'ALT', 'M', '#67e8f9');
  gauge(ctx, 710, 628, 35, Math.abs(p.vy), 30, 'V/S', 'M/S', state.missionComplete && Math.abs(p.vy) > FLIGHT.landingSink ? '#ff8b75' : '#ffd166');
  gauge(ctx, 870, 628, 35, (p.heading * 180 / Math.PI + 360) % 360, 360, 'HEADING', headingName(p.heading), '#67e8f9');
  label(ctx, 'P ' + p.pitch.toFixed(2) + '  R ' + p.roll.toFixed(2) + '  WIND ' + state.crosswind.toFixed(1), 940, 625, 11, '#a9c7c5', 'left', '700', MONO);
  label(ctx, p.stall ? 'STALL' : state.scooping ? 'SCOOP' : state.missionComplete ? 'LANDING' : 'STABLE', 940, 649, 12, p.stall ? '#ff8b75' : '#67e8f9', 'left', '800', MONO);
  label(ctx, 'BEST ' + String(best).padStart(5, '0'), 940, 671, 10, '#a9c7c5', 'left', '700', MONO);

  panel(ctx, 986, 548, 270, 140, 'PILOT CONTROLS', '#ffd166');
  label(ctx, 'W / S   THROTTLE', 1004, 599, 12, '#fff1d6', 'left', '700', MONO);
  label(ctx, 'A / D   BANK · MOUSE STEERS', 1004, 623, 12, '#fff1d6', 'left', '700', MONO);
  label(ctx, 'I / K   PITCH · E  DROP/SCOOP', 1004, 647, 11, '#fff1d6', 'left', '700', MONO);
  label(ctx, 'P / ESC PAUSE    R RESTART', 1004, 671, 11, '#a9c7c5', 'left', '700', MONO);

  if (state.bannerTimer > 0 && state.screen === SCREEN_PLAY) {
    rounded(ctx, 396, 84, 488, 65, 9); ctx.fillStyle = 'rgba(7,20,38,0.9)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.4)'; ctx.stroke();
    label(ctx, state.banner, 640, 113, 18, '#ffd166', 'center', '800', MONO);
    label(ctx, state.bannerSub, 640, 137, 12, '#fff1d6', 'center', '700', MONO);
  }
  if (state.noticeTimer > 0 && state.screen === SCREEN_PLAY) label(ctx, state.notice, 640, 552, 13, '#ffd166', 'center', '800', MONO);
  if (state.hitFlash > 0) { ctx.fillStyle = 'rgba(255,75,65,' + (state.hitFlash * 0.8) + ')'; ctx.fillRect(0, 0, 1280, 720); }
}

export function drawTitle(ctx) {
  rounded(ctx, 46, 164, 390, 292, 12); ctx.fillStyle = 'rgba(6,22,36,0.94)'; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.5; ctx.stroke();
  label(ctx, 'A CANYON AIR TANKER', 70, 198, 12, '#67e8f9', 'left', '700', MONO);
  label(ctx, 'FIREBREAK', 70, 254, 42, '#fff1d6', 'left', '800', MONO);
  label(ctx, 'SCOOP · DROP · LAND', 70, 300, 15, '#ffd166', 'left', '800', MONO);
  label(ctx, 'Three fire fronts. One water tank.', 70, 350, 14, '#fff1d6', 'left', '400', FONT);
  label(ctx, 'Scoop low over the river, drop with E,', 70, 378, 14, '#fff1d6', 'left', '400', FONT);
  label(ctx, 'then land on mesa runway 27.', 70, 400, 14, '#fff1d6', 'left', '400', FONT);
  rounded(ctx, 70, 424, 330, 42, 5); ctx.fillStyle = '#e76f51'; ctx.fill();
  label(ctx, 'ENTER / CLICK · LAUNCH', 235, 451, 14, '#102b46', 'center', '800', MONO);
}

export function drawResult(ctx, state) {
  const win = state.screen === SCREEN_WIN;
  rounded(ctx, 42, 158, 390, 304, 12); ctx.fillStyle = 'rgba(6,22,36,0.94)'; ctx.fill();
  ctx.strokeStyle = win ? '#67e8f9' : '#ff8b75'; ctx.lineWidth = 1.5; ctx.stroke();
  label(ctx, win ? 'SORTIE COMPLETE' : 'SORTIE ENDED', 66, 192, 12, win ? '#67e8f9' : '#ff8b75', 'left', '700', MONO);
  label(ctx, win ? 'FIRE LINE' : 'FIREBREAK', 66, 246, 38, '#fff1d6', 'left', '800', MONO);
  label(ctx, win ? 'CONTAINED' : 'DOWN', 66, 290, 38, '#fff1d6', 'left', '800', MONO);
  if (win) {
    label(ctx, 'LANDING GRADE', 66, 326, 11, '#a9c7c5', 'left', '700', MONO);
    label(ctx, state.landingGrade, 66, 372, 46, '#ffd166', 'left', '800', MONO);
    label(ctx, 'TOUCHDOWN ' + state.landingSink.toFixed(1) + ' M/S', 142, 354, 12, '#fff1d6', 'left', '700', MONO);
    label(ctx, 'HULL ' + Math.round(state.plane.hull) + '% · WATER ' + Math.round(state.plane.water) + '%', 142, 376, 11, '#fff1d6', 'left', '700', MONO);
  } else {
    label(ctx, state.overReason, 66, 340, 13, '#ffb08e', 'left', '700', MONO);
    label(ctx, 'CHECK SPEED, SINK AND HEADING', 66, 366, 11, '#fff1d6', 'left', '700', MONO);
  }
  label(ctx, 'SCORE ' + String(state.score).padStart(5, '0'), 66, 408, 16, '#ffd166', 'left', '800', MONO);
  rounded(ctx, 66, 424, 330, 40, 5); ctx.fillStyle = win ? '#67e8f9' : '#e76f51'; ctx.fill();
  label(ctx, 'R / ENTER · FLY AGAIN', 231, 450, 13, '#102b46', 'center', '800', MONO);
}

export function drawPause(ctx) {
  rounded(ctx, 465, 294, 350, 112, 10); ctx.fillStyle = 'rgba(6,22,36,0.94)'; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.stroke();
  label(ctx, 'PAUSED', 640, 340, 30, '#fff1d6', 'center', '800', MONO);
  label(ctx, 'P / ESC OR CLICK TO RESUME', 640, 374, 13, '#67e8f9', 'center', '700', MONO);
}
