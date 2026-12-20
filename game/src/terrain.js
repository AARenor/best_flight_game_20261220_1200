import { FIELD, HEIGHT, RUNWAY, WIDTH } from './config.js';
import { project } from './camera.js';
import { clamp, randomGenerator } from './random.js';

export function makeLandscape(seed) {
  const rand = randomGenerator(seed * 31 + 7);
  const ridges = Array.from({ length: 4 }, (_, layer) => Array.from({ length: 18 }, (_, i) => ({
    x: i * 86 - 120, h: 35 + rand() * (95 + layer * 24), w: 80 + rand() * 130
  })));
  const clouds = Array.from({ length: 12 }, () => ({ x: rand() * 1500 - 100, y: 65 + rand() * 190, s: 25 + rand() * 65 }));
  const mirrors = Array.from({ length: 30 }, (_, i) => ({
    x: ((i % 6) - 2.5) * 48 + (rand() - 0.5) * 12,
    z: FIELD.z + Math.floor(i / 6) * 52 + rand() * 16,
    tilt: rand() * 0.5 + 0.4
  }));
  return { ridges, clouds, mirrors, dust: Array.from({ length: 42 }, () => ({ x: rand() * WIDTH, y: 280 + rand() * 400, s: 1 + rand() * 3 })) };
}
function polygon(ctx, points, fill, stroke = null, width = 1) {
  if (points.some((point) => !point)) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function line(ctx, a, b, color, width = 1) {
  if (!a || !b) return;
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
}
export function drawSky(ctx, state, camera, terrain) {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, '#29243f');
  gradient.addColorStop(0.38, '#815065');
  gradient.addColorStop(0.7, '#e88b70');
  gradient.addColorStop(1, '#f6c47f');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const sunX = 1010 - state.plane.x * 0.08;
  const sunY = 164;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255,244,188,0.98)');
  glow.addColorStop(0.18, 'rgba(255,203,125,0.55)');
  glow.addColorStop(1, 'rgba(255,157,111,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = '#ffe7a6'; ctx.beginPath(); ctx.arc(sunX, sunY, 35, 0, Math.PI * 2); ctx.fill();
  for (const cloud of terrain.clouds) {
    const x = ((cloud.x - state.plane.z * 0.025 + 1600) % 1600) - 160;
    ctx.fillStyle = 'rgba(255,205,178,0.16)';
    ctx.beginPath(); ctx.ellipse(x, cloud.y, cloud.s * 1.8, cloud.s * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + cloud.s * 0.6, cloud.y - 8, cloud.s, cloud.s * 0.32, 0, 0, Math.PI * 2); ctx.fill();
  }
}
export function drawLandscape(ctx, state, camera, terrain) {
  const horizon = camera.horizon;
  const ground = ctx.createLinearGradient(0, horizon, 0, HEIGHT);
  ground.addColorStop(0, '#9b5d62'); ground.addColorStop(0.45, '#613f50'); ground.addColorStop(1, '#202b3b');
  ctx.fillStyle = ground; ctx.fillRect(0, horizon, WIDTH, HEIGHT - horizon);
  for (let layer = 0; layer < terrain.ridges.length; layer += 1) {
    const points = [{ x: -80, y: horizon + 35 + layer * 14 }];
    const shift = state.plane.x * (0.03 + layer * 0.015) + state.plane.z * (0.008 + layer * 0.004);
    for (const ridge of terrain.ridges[layer]) {
      const x = ridge.x - shift;
      points.push({ x, y: horizon + 30 + layer * 14 - ridge.h * (0.45 + layer * 0.1) });
      points.push({ x: x + ridge.w, y: horizon + 35 + layer * 14 });
    }
    points.push({ x: WIDTH + 80, y: horizon + 100 }, { x: -80, y: horizon + 100 });
    polygon(ctx, points, ['#694557', '#583d52', '#45364b', '#302f43'][layer]);
  }
  const wallShift = Math.sin(state.plane.z * 0.002) * 28 + state.plane.x * 0.18;
  polygon(ctx, [{x:0,y:horizon+20},{x:270+wallShift,y:horizon+65},{x:390+wallShift,y:HEIGHT},{x:0,y:HEIGHT}], '#3b3043');
  polygon(ctx, [{x:WIDTH,y:horizon+20},{x:1010-wallShift,y:horizon+65},{x:890-wallShift,y:HEIGHT},{x:WIDTH,y:HEIGHT}], '#3b3043');
  polygon(ctx, [{x:0,y:horizon+85},{x:210+wallShift,y:horizon+105},{x:300+wallShift,y:HEIGHT},{x:0,y:HEIGHT}], '#56404a');
  polygon(ctx, [{x:WIDTH,y:horizon+85},{x:1070-wallShift,y:horizon+105},{x:980-wallShift,y:HEIGHT},{x:WIDTH,y:HEIGHT}], '#56404a');
  ctx.strokeStyle = 'rgba(238,157,113,0.22)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const y = horizon + 105 + i * 48;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(250 + wallShift + i * 12, y + 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(WIDTH, y); ctx.lineTo(1030 - wallShift - i * 12, y + 22); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(240,181,133,0.16)'; ctx.lineWidth = 1;
  for (let i = -7; i <= 7; i += 1) {
    ctx.beginPath(); ctx.moveTo(WIDTH / 2 + i * 18 - state.plane.x * 0.05, horizon);
    ctx.lineTo(WIDTH / 2 + i * 150 - state.plane.x * 0.45, HEIGHT); ctx.stroke();
  }
  for (let i = 0; i < 13; i += 1) {
    const t = i / 13;
    const y = horizon + Math.pow(t, 1.65) * (HEIGHT - horizon);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke();
  }
  drawRunway(ctx, state, camera);
  drawSolarField(ctx, state, camera, terrain);
  for (const dust of terrain.dust) {
    ctx.fillStyle = 'rgba(255,203,143,0.22)';
    ctx.fillRect((dust.x + state.elapsed * 8) % WIDTH, dust.y, dust.s, dust.s);
  }
}
function drawRunway(ctx, state, camera) {
  const r = RUNWAY;
  const nearLeft = project(camera, { x: r.x - r.width / 2, y: 0, z: r.z });
  const nearRight = project(camera, { x: r.x + r.width / 2, y: 0, z: r.z });
  const farLeft = project(camera, { x: r.x - r.width / 2, y: 0, z: r.end });
  const farRight = project(camera, { x: r.x + r.width / 2, y: 0, z: r.end });
  polygon(ctx, [nearLeft, nearRight, farRight, farLeft], '#252b38', '#e5b47d', 2);
  for (let z = r.z + 25; z < r.end; z += 64) {
    polygon(ctx, [project(camera,{x:-3,y:1,z}), project(camera,{x:3,y:1,z}), project(camera,{x:3,y:1,z:z+30}), project(camera,{x:-3,y:1,z:z+30})], '#f7d99b');
  }
  for (const side of [-1, 1]) {
    line(ctx, project(camera,{x:side*(r.width/2-8),y:2,z:r.z}), project(camera,{x:side*(r.width/2-8),y:2,z:r.end}), '#f5c477', 3);
  }
  const label = project(camera, { x: 0, y: 3, z: r.z + 95 });
  if (label && label.scale > 0.2) {
    ctx.fillStyle = '#ffe7b0'; ctx.textAlign = 'center'; ctx.font = '900 ' + clamp(18 * label.scale, 12, 34) + 'px monospace';
    ctx.fillText('27', label.x, label.y - 8);
  }
}
function drawSolarField(ctx, state, camera, terrain) {
  for (const mirror of terrain.mirrors) {
    const center = project(camera, { x: mirror.x, y: 5, z: mirror.z });
    if (!center || center.scale < 0.08) continue;
    const w = 19 * center.scale;
    const h = 8 * center.scale;
    const points = [{x:center.x-w,y:center.y-h},{x:center.x+w,y:center.y-h*0.6},{x:center.x+w*0.7,y:center.y+h},{x:center.x-w*0.7,y:center.y+h*0.6}];
    polygon(ctx, points, state.phase === 'scan' ? '#f7c876' : '#b96f68', '#ffe3a1', 1);
    line(ctx, {x:center.x-w*0.6,y:center.y-h*0.5},{x:center.x+w*0.5,y:center.y+h*0.45}, 'rgba(255,246,194,0.8)', 1);
    line(ctx, {x:center.x,y:center.y+h},{x:center.x,y:center.y+h+12*center.scale}, '#493b48', 2);
  }
  if (state.phase === 'scan' || state.phase === 'landing') {
    const label = project(camera, { x: FIELD.x, y: 20, z: FIELD.z + 40 });
    if (label) {
      ctx.fillStyle = '#8ff2df'; ctx.font = '700 13px monospace'; ctx.textAlign = 'center';
      ctx.fillText('HELIOSTAT ARRAY // LOW PASS', label.x, label.y - 20);
    }
  }
}
export function drawTargets(ctx, state, camera) {
  if (state.phase === 'gates') {
    state.gates.forEach((gate, index) => {
      if (gate.done) return;
      const point = project(camera, gate);
      if (!point) return;
      const radius = clamp(65 * point.scale, 12, 150);
      const active = index === state.gatesCleared;
      ctx.save();
      ctx.strokeStyle = active ? '#ffd06f' : 'rgba(119,224,209,0.55)';
      ctx.lineWidth = active ? 5 : 2;
      ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = active ? 18 : 8;
      ctx.setLineDash(active ? [14, 8] : [5, 9]);
      ctx.lineDashOffset = -state.elapsed * 22;
      ctx.beginPath(); ctx.ellipse(point.x, point.y, radius, radius * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.shadowBlur = 0;
      ctx.strokeStyle = active ? '#fff0b5' : '#77e0d1'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(point.x - radius * 0.25, point.y); ctx.lineTo(point.x + radius * 0.25, point.y);
      ctx.moveTo(point.x, point.y - radius * 0.2); ctx.lineTo(point.x, point.y + radius * 0.2); ctx.stroke();
      ctx.fillStyle = active ? '#ffe5a0' : '#9bd8ce'; ctx.font = '900 13px monospace'; ctx.textAlign = 'center';
      ctx.fillText('GATE ' + String(index + 1).padStart(2, '0') + '  ' + Math.max(0, Math.round(gate.z - state.plane.z)) + ' M', point.x, point.y - radius * 0.72 - 14);
      ctx.restore();
    });
  } else if (state.phase === 'scan') {
    const point = project(camera, { x: FIELD.x, y: 55, z: FIELD.z + 80 });
    if (point) {
      const radius = clamp(90 * point.scale, 20, 170);
      ctx.strokeStyle = '#77e0d1'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.ellipse(point.x, point.y, radius, radius * 0.45, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
  }
}
export function drawEffects(ctx, state, camera) {
  if (state.photoProgress > 0 && state.phase === 'scan') {
    const target = project(camera, { x: FIELD.x, y: 0, z: FIELD.z + 100 });
    if (target) {
      const gradient = ctx.createLinearGradient(WIDTH / 2, HEIGHT * 0.7, target.x, target.y);
      gradient.addColorStop(0, 'rgba(119,224,209,0.03)'); gradient.addColorStop(1, 'rgba(119,224,209,0.28)');
      polygon(ctx, [{x:WIDTH/2-35,y:HEIGHT*0.72},{x:WIDTH/2+35,y:HEIGHT*0.72},{x:target.x+80,y:target.y},{x:target.x-80,y:target.y}], gradient);
    }
  }
  if (state.plane.speed > 115) {
    ctx.strokeStyle = 'rgba(255,226,174,0.28)'; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i += 1) {
      const x = (i * 137 + state.elapsed * 190) % WIDTH;
      const y = 300 + (i * 53) % 350;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 35, y + 8); ctx.stroke();
    }
  }
  if (state.hitFlash > 0) { ctx.fillStyle = 'rgba(255,83,75,' + (state.hitFlash * 0.8) + ')'; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
}