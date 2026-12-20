import { FIELD, HEIGHT, RUNWAY, WIDTH } from './config.js';
import { project } from './camera.js';
import { clamp, randomGenerator } from './random.js';

function polygon(ctx, points, fill, stroke = null, width = 1) {
  const valid = points.filter(Boolean);
  if (valid.length < 3) return;
  ctx.beginPath(); ctx.moveTo(valid[0].x, valid[0].y);
  for (let i = 1; i < valid.length; i += 1) ctx.lineTo(valid[i].x, valid[i].y);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function strokeLine(ctx, a, b, color, width = 1, dash = []) {
  if (!a || !b) return;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore();
}
export function makeLandscape(seed) {
  const rand = randomGenerator(seed * 31 + 7);
  const ridges = Array.from({ length: 5 }, (_, layer) => Array.from({ length: 28 }, (_, i) => ({
    x: i * 78 - 320, h: 38 + rand() * (85 + layer * 30), w: 70 + rand() * 120
  })));
  const segments = Array.from({ length: 32 }, (_, i) => ({
    z: -360 + i * 112,
    width: 300 + rand() * 115,
    height: 125 + rand() * 190,
    skew: (rand() - 0.5) * 70,
    tone: rand()
  }));
  const clouds = Array.from({ length: 16 }, () => ({ x: rand() * 1700 - 200, y: 55 + rand() * 210, s: 28 + rand() * 75, a: 0.08 + rand() * 0.13 }));
  const mirrors = Array.from({ length: 36 }, (_, i) => ({
    x: ((i % 6) - 2.5) * 52 + (rand() - 0.5) * 14,
    z: FIELD.z + Math.floor(i / 6) * 43 + rand() * 12,
    tilt: rand() * 0.5 + 0.4
  }));
  return { ridges, segments, clouds, mirrors, dust: Array.from({ length: 58 }, () => ({ x: rand() * WIDTH, y: 260 + rand() * 400, s: 1 + rand() * 3, p: rand() * 6 })) };
}
export function drawSky(ctx, state, camera, terrain) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#101a35'); sky.addColorStop(0.38, '#4b3853'); sky.addColorStop(0.7, '#d47c6c'); sky.addColorStop(1, '#f2b477');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const sun = ctx.createRadialGradient(1000, 168, 8, 1000, 168, 145);
  sun.addColorStop(0, 'rgba(255,246,196,0.98)'); sun.addColorStop(0.18, 'rgba(255,207,133,0.72)'); sun.addColorStop(1, 'rgba(255,157,111,0)');
  ctx.fillStyle = sun; ctx.fillRect(830, 0, 340, 340);
  ctx.fillStyle = '#ffe8b0'; ctx.beginPath(); ctx.arc(1000, 168, 35, 0, Math.PI * 2); ctx.fill();
  for (const cloud of terrain.clouds) {
    const x = ((cloud.x - state.plane.x * 0.12 - state.elapsed * 3) % 1700 + 1700) % 1700 - 200;
    ctx.fillStyle = 'rgba(255,214,190,' + cloud.a + ')';
    ctx.beginPath(); ctx.ellipse(x, cloud.y, cloud.s * 1.8, cloud.s * 0.42, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + cloud.s * 0.55, cloud.y - cloud.s * 0.2, cloud.s, cloud.s * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (let layer = 0; layer < terrain.ridges.length; layer += 1) {
    const ridge = terrain.ridges[layer];
    const base = HEIGHT * (0.35 + layer * 0.047);
    const offset = (state.plane.x * (0.1 + layer * 0.04) + state.plane.z * (0.018 + layer * 0.008)) % 180;
    const gradient = ctx.createLinearGradient(0, base - 170, 0, base + 90);
    const colors = [['#3b304b','#6e4653'],['#49334b','#85515a'],['#513449','#995b5d'],['#3c2b40','#74434e'],['#241f33','#4c3041']][layer];
    gradient.addColorStop(0, colors[0]); gradient.addColorStop(1, colors[1]);
    ctx.beginPath(); ctx.moveTo(-250, HEIGHT);
    for (let i = 0; i < ridge.length; i += 1) {
      const point = ridge[i]; const x = point.x - offset;
      ctx.lineTo(x, base - point.h); ctx.lineTo(x + point.w * 0.48, base - point.h * 0.32);
    }
    ctx.lineTo(WIDTH + 300, HEIGHT); ctx.closePath(); ctx.fillStyle = gradient; ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,145,' + (0.08 + layer * 0.025) + ')'; ctx.lineWidth = 2; ctx.stroke();
  }
  const haze = ctx.createLinearGradient(0, HEIGHT * 0.32, 0, HEIGHT * 0.65);
  haze.addColorStop(0, 'rgba(255,190,145,0)'); haze.addColorStop(0.55, 'rgba(255,190,145,0.12)'); haze.addColorStop(1, 'rgba(255,190,145,0)');
  ctx.fillStyle = haze; ctx.fillRect(0, HEIGHT * 0.3, WIDTH, HEIGHT * 0.38);
}
export function drawLandscape(ctx, state, camera, terrain) {
  const segments = terrain.segments.filter((s) => s.z > camera.z + 35 && s.z < camera.z + 2300).sort((a, b) => b.z - a.z);
  for (let i = 0; i < segments.length - 1; i += 1) {
    const far = segments[i]; const near = segments[i + 1];
    const fl = { x: -far.width + far.skew, y: 0, z: far.z }; const fr = { x: far.width + far.skew, y: 0, z: far.z };
    const nl = { x: -near.width + near.skew, y: 0, z: near.z }; const nr = { x: near.width + near.skew, y: 0, z: near.z };
    const floor = ctx.createLinearGradient(0, HEIGHT * 0.45, 0, HEIGHT);
    floor.addColorStop(0, far.tone > 0.5 ? '#6e4650' : '#65404b'); floor.addColorStop(1, '#2b2538');
    polygon(ctx, [project(camera, fl), project(camera, fr), project(camera, nr), project(camera, nl)], floor, 'rgba(238,151,113,0.12)', 1);
    for (const side of [-1, 1]) {
      const fBottom = { x: side * far.width + far.skew, y: 0, z: far.z };
      const nBottom = { x: side * near.width + near.skew, y: 0, z: near.z };
      const fTop = { x: side * (far.width + 105) + far.skew, y: far.height, z: far.z };
      const nTop = { x: side * (near.width + 105) + near.skew, y: near.height, z: near.z };
      const wall = ctx.createLinearGradient(0, HEIGHT * 0.25, 0, HEIGHT * 0.85);
      wall.addColorStop(0, side < 0 ? '#9b5c5d' : '#74434f'); wall.addColorStop(0.45, side < 0 ? '#63404e' : '#4c3346'); wall.addColorStop(1, '#241f31');
      polygon(ctx, [project(camera, fBottom), project(camera, fTop), project(camera, nTop), project(camera, nBottom)], wall, 'rgba(255,174,128,0.2)', 1.2);
      for (const fraction of [0.28, 0.55, 0.78]) {
        strokeLine(ctx, project(camera, { ...fBottom, y: far.height * fraction }), project(camera, { ...nBottom, y: near.height * fraction }), 'rgba(255,190,145,0.16)', 1);
      }
      strokeLine(ctx, project(camera, fTop), project(camera, nTop), 'rgba(255,207,153,0.42)', 2);
    }
    for (const fraction of [-0.66, -0.33, 0, 0.33, 0.66]) {
      strokeLine(ctx, project(camera, { x: far.width * fraction + far.skew, y: 1, z: far.z }), project(camera, { x: near.width * fraction + near.skew, y: 1, z: near.z }), 'rgba(255,190,145,0.12)', 1);
    }
  }
  drawRunway(ctx, state, camera);
  drawSolarField(ctx, state, camera, terrain);
}
function drawRunway(ctx, state, camera) {
  const z0 = RUNWAY.z; const z1 = RUNWAY.end; const w = RUNWAY.width / 2;
  const surface = ctx.createLinearGradient(0, HEIGHT * 0.5, 0, HEIGHT);
  surface.addColorStop(0, '#34404a'); surface.addColorStop(1, '#111c29');
  polygon(ctx, [project(camera, {x:-w,y:2,z:z0}), project(camera, {x:w,y:2,z:z0}), project(camera, {x:w,y:2,z:z1}), project(camera, {x:-w,y:2,z:z1})], surface, '#d79b62', 2);
  for (const side of [-1, 1]) {
    strokeLine(ctx, project(camera, {x:side*(w-7),y:3,z:z0}), project(camera, {x:side*(w-7),y:3,z:z1}), '#f7d89b', 2);
    for (let z = z0 + 20; z < z1; z += 58) {
      const p = project(camera, {x:side*(w+9),y:5,z});
      if (p) { ctx.save(); ctx.shadowColor = '#71f0dc'; ctx.shadowBlur = 12; ctx.fillStyle = '#b9fff1'; ctx.beginPath(); ctx.arc(p.x, p.y, clamp(p.scale * 3, 1.5, 5), 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    }
  }
  for (let z = z0 + 35; z < z1 - 20; z += 74) {
    strokeLine(ctx, project(camera, {x:0,y:4,z}), project(camera, {x:0,y:4,z:z+34}), '#fff0c9', 3);
  }
  for (let i = -3; i <= 3; i += 1) {
    strokeLine(ctx, project(camera, {x:i*17,y:4,z:z0+12}), project(camera, {x:i*17,y:4,z:z0+42}), '#fff0c9', 4);
  }
  const label = project(camera, {x:0,y:5,z:z0+100});
  if (label) { ctx.fillStyle = '#fff0c9'; ctx.font = '700 ' + clamp(label.scale * 22, 12, 42) + 'px monospace'; ctx.textAlign = 'center'; ctx.fillText('27', label.x, label.y); }
}
function drawSolarField(ctx, state, camera, terrain) {
  for (const mirror of terrain.mirrors) {
    const base = project(camera, {x:mirror.x,y:3,z:mirror.z});
    const top = project(camera, {x:mirror.x,y:30,z:mirror.z});
    if (!base || !top) continue;
    const w = clamp(base.scale * 20, 2, 28); const h = Math.abs(base.y - top.y);
    ctx.save(); ctx.shadowColor = state.phase === 'scan' ? '#71f0dc' : '#ffc66d'; ctx.shadowBlur = state.phase === 'scan' ? 18 : 5;
    polygon(ctx, [{x:base.x-w,y:base.y},{x:top.x-w,y:top.y},{x:top.x+w,y:top.y},{x:base.x+w,y:base.y}], state.phase === 'scan' ? '#8de4d4' : '#d88b62', '#ffe0a6', 1);
    ctx.restore();
    strokeLine(ctx, base, {x:base.x,y:base.y+10}, '#1a2534', 2);
  }
  if (state.phase === 'scan' && state.photoProgress > 0) {
    const p = project(camera, {x:FIELD.x,y:20,z:FIELD.z+80});
    if (p) { ctx.strokeStyle = 'rgba(113,240,220,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([8,8]); ctx.beginPath(); ctx.moveTo(WIDTH/2, HEIGHT*0.72); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]); }
  }
}
export function drawTargets(ctx, state, camera) {
  if (state.phase === 'gates') {
    state.gates.forEach((gate, index) => {
      if (gate.done) return;
      const p = project(camera, gate);
      if (!p || p.depth > 1900) return;
      const radius = clamp(gate.r * p.scale, 14, 155);
      const active = index === state.gatesCleared;
      ctx.save(); ctx.translate(p.x, p.y); ctx.shadowColor = active ? '#71f0dc' : '#e7a75d'; ctx.shadowBlur = active ? 22 : 8;
      ctx.strokeStyle = active ? '#a4fff0' : 'rgba(255,198,109,0.55)'; ctx.lineWidth = active ? 5 : 2;
      ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([9, 9]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, radius + 10, state.elapsed * 0.3, Math.PI * 2 + state.elapsed * 0.3); ctx.stroke(); ctx.setLineDash([]);
      for (const angle of [0, Math.PI/2, Math.PI, Math.PI*1.5]) {
        ctx.beginPath(); ctx.moveTo(Math.cos(angle)*(radius-12), Math.sin(angle)*(radius-12)); ctx.lineTo(Math.cos(angle)*(radius+17), Math.sin(angle)*(radius+17)); ctx.stroke();
      }
      ctx.shadowBlur = 0; ctx.fillStyle = active ? '#e4fff7' : '#ffc66d'; ctx.font = '700 13px monospace'; ctx.textAlign = 'center';
      ctx.fillText('GATE ' + String(index + 1).padStart(2, '0') + '  //  ' + Math.max(0, Math.round(gate.z - state.plane.z)) + ' M', 0, -radius - 22);
      if (active) { ctx.font = '10px monospace'; ctx.fillStyle = '#ffc66d'; ctx.fillText('ALIGN  ·  THROTTLE  ·  COMMIT', 0, radius + 28); }
      ctx.restore();
    });
  }
  if (state.phase === 'landing') {
    const p = project(camera, {x:RUNWAY.x,y:12,z:RUNWAY.z});
    if (p) { ctx.save(); ctx.strokeStyle = '#71f0dc'; ctx.lineWidth = 3; ctx.setLineDash([12,8]); ctx.beginPath(); ctx.arc(p.x, p.y, 42, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#d9fff5'; ctx.font = '700 14px monospace'; ctx.textAlign = 'center'; ctx.fillText('RUNWAY 27  //  GEAR DOWN', p.x, p.y - 55); ctx.restore(); }
  }
}
export function drawEffects(ctx, state, camera, terrain) {
  if (state.plane.speed > 112) {
    ctx.strokeStyle = 'rgba(255,226,174,0.25)'; ctx.lineWidth = 2;
    for (let i = 0; i < 16; i += 1) {
      const x = (i * 137 + state.elapsed * 210) % WIDTH; const y = 260 + (i * 53) % 360;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 42, y + 9); ctx.stroke();
    }
  }
  for (const dust of terrain.dust) {
    const x = (dust.x + state.elapsed * (12 + dust.s * 4)) % WIDTH;
    ctx.fillStyle = 'rgba(255,209,158,' + (0.08 + dust.s * 0.025) + ')'; ctx.fillRect(x, dust.y, dust.s * 2, dust.s);
  }
  if (state.hitFlash > 0) { ctx.fillStyle = 'rgba(255,83,75,' + (state.hitFlash * 0.65) + ')'; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
}
