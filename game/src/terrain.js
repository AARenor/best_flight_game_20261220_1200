import { FIELD, HEIGHT, ROUTES, RUNWAY, WIDTH } from './config.js';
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
  const ridges = Array.from({ length: 6 }, (_, layer) => Array.from({ length: 32 }, (_, i) => ({
    x: i * 72 - 360, h: 38 + rand() * (85 + layer * 30), w: 64 + rand() * 120
  })));
  const segments = Array.from({ length: 36 }, (_, i) => ({
    z: -360 + i * 112, width: 300 + rand() * 115, height: 125 + rand() * 190,
    skew: (rand() - 0.5) * 70, tone: rand(), glow: rand()
  }));
  const clouds = Array.from({ length: 18 }, () => ({ x: rand() * 1700 - 200, y: 55 + rand() * 210, s: 28 + rand() * 75, a: 0.08 + rand() * 0.13 }));
  const mirrors = Array.from({ length: 36 }, (_, i) => ({
    x: ((i % 6) - 2.5) * 52 + (rand() - 0.5) * 14,
    z: FIELD.z + Math.floor(i / 6) * 43 + rand() * 12,
    tilt: rand() * 0.5 + 0.4
  }));
  const stars = Array.from({ length: 70 }, () => ({ x: rand() * WIDTH, y: rand() * 250, s: 0.5 + rand() * 1.5, a: 0.2 + rand() * 0.55 }));
  return { ridges, segments, clouds, mirrors, stars,
    dust: Array.from({ length: 70 }, () => ({ x: rand() * WIDTH, y: 260 + rand() * 400, s: 1 + rand() * 3, p: rand() * 6 })) };
}
export function drawSky(ctx, state, camera, terrain) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#070d1d'); sky.addColorStop(0.35, '#24213d'); sky.addColorStop(0.68, '#9b4f52'); sky.addColorStop(1, '#f2a65a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (const star of terrain.stars) {
    ctx.fillStyle = 'rgba(244,251,255,' + star.a + ')'; ctx.fillRect(star.x, star.y, star.s, star.s);
  }
  const sun = ctx.createRadialGradient(1000, 168, 8, 1000, 168, 165);
  sun.addColorStop(0, 'rgba(255,246,196,0.98)'); sun.addColorStop(0.18, 'rgba(255,207,133,0.72)'); sun.addColorStop(1, 'rgba(255,107,87,0)');
  ctx.fillStyle = sun; ctx.fillRect(810, 0, 380, 360);
  ctx.fillStyle = '#ffd89a'; ctx.beginPath(); ctx.arc(1000, 168, 35, 0, Math.PI * 2); ctx.fill();
  for (const cloud of terrain.clouds) {
    const x = ((cloud.x - state.plane.x * 0.12 - state.elapsed * 3) % 1700 + 1700) % 1700 - 200;
    ctx.fillStyle = 'rgba(255,190,165,' + cloud.a + ')';
    ctx.beginPath(); ctx.ellipse(x, cloud.y, cloud.s * 1.8, cloud.s * 0.42, -0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + cloud.s * 0.55, cloud.y - cloud.s * 0.2, cloud.s, cloud.s * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  const volcanoGlow = ctx.createRadialGradient(280, 300, 4, 280, 300, 130);
  volcanoGlow.addColorStop(0, 'rgba(255,107,87,0.42)'); volcanoGlow.addColorStop(1, 'rgba(255,107,87,0)');
  ctx.fillStyle = volcanoGlow; ctx.fillRect(120, 170, 320, 260);
  for (let layer = 0; layer < terrain.ridges.length; layer += 1) {
    const ridge = terrain.ridges[layer]; const base = HEIGHT * (0.31 + layer * 0.045);
    const offset = (state.plane.x * (0.1 + layer * 0.04) + state.plane.z * (0.018 + layer * 0.008)) % 180;
    const gradient = ctx.createLinearGradient(0, base - 170, 0, base + 90);
    const colors = [['#17182d','#493149'],['#251d35','#613b4b'],['#32263d','#784653'],['#3b2b42','#8b4d55'],['#252238','#4e3546'],['#141a29','#252b3d']][layer];
    gradient.addColorStop(0, colors[0]); gradient.addColorStop(1, colors[1]);
    ctx.beginPath(); ctx.moveTo(-250, HEIGHT);
    for (let i = 0; i < ridge.length; i += 1) {
      const point = ridge[i]; const x = point.x - offset;
      ctx.lineTo(x, base - point.h); ctx.lineTo(x + point.w * 0.48, base - point.h * 0.32);
    }
    ctx.lineTo(WIDTH + 300, HEIGHT); ctx.closePath(); ctx.fillStyle = gradient; ctx.fill();
    ctx.strokeStyle = 'rgba(255,174,128,' + (0.08 + layer * 0.025) + ')'; ctx.lineWidth = 2; ctx.stroke();
  }
  const haze = ctx.createLinearGradient(0, HEIGHT * 0.32, 0, HEIGHT * 0.65);
  haze.addColorStop(0, 'rgba(255,190,145,0)'); haze.addColorStop(0.55, 'rgba(255,190,145,0.14)'); haze.addColorStop(1, 'rgba(255,190,145,0)');
  ctx.fillStyle = haze; ctx.fillRect(0, HEIGHT * 0.3, WIDTH, HEIGHT * 0.38);
}
export function drawLandscape(ctx, state, camera, terrain) {
  const segments = terrain.segments.filter((s) => s.z > camera.z + 35 && s.z < camera.z + 2300).sort((a, b) => b.z - a.z);
  for (let i = 0; i < segments.length - 1; i += 1) {
    const far = segments[i]; const near = segments[i + 1];
    const fl = { x: -far.width + far.skew, y: 0, z: far.z }; const fr = { x: far.width + far.skew, y: 0, z: far.z };
    const nl = { x: -near.width + near.skew, y: 0, z: near.z }; const nr = { x: near.width + near.skew, y: 0, z: near.z };
    const floor = ctx.createLinearGradient(0, HEIGHT * 0.45, 0, HEIGHT);
    floor.addColorStop(0, '#3b2b42'); floor.addColorStop(1, '#111522');
    polygon(ctx, [project(camera, fl), project(camera, fr), project(camera, nr), project(camera, nl)], floor, 'rgba(255,174,128,0.16)', 1);
    const lavaFar = 28 + Math.sin(far.z * 0.01) * 18; const lavaNear = 28 + Math.sin(near.z * 0.01) * 18;
    const lava = ctx.createLinearGradient(0, HEIGHT * 0.45, 0, HEIGHT);
    lava.addColorStop(0, '#ffc857'); lava.addColorStop(0.45, '#ff6b57'); lava.addColorStop(1, '#8e2f3d');
    polygon(ctx, [project(camera, {x:far.skew-lavaFar,y:3,z:far.z}), project(camera, {x:far.skew+lavaFar,y:3,z:far.z}), project(camera, {x:near.skew+lavaNear,y:3,z:near.z}), project(camera, {x:near.skew-lavaNear,y:3,z:near.z})], lava, 'rgba(255,200,87,0.65)', 1.5);
    for (const side of [-1, 1]) {
      const fBottom = { x: side * far.width + far.skew, y: 0, z: far.z };
      const nBottom = { x: side * near.width + near.skew, y: 0, z: near.z };
      const fTop = { x: side * (far.width + 105) + far.skew, y: far.height, z: far.z };
      const nTop = { x: side * (near.width + 105) + near.skew, y: near.height, z: near.z };
      const wall = ctx.createLinearGradient(0, HEIGHT * 0.25, 0, HEIGHT * 0.85);
      wall.addColorStop(0, side < 0 ? '#8b4d55' : '#613b4b'); wall.addColorStop(0.45, side < 0 ? '#493149' : '#32263d'); wall.addColorStop(1, '#111522');
      polygon(ctx, [project(camera, fBottom), project(camera, fTop), project(camera, nTop), project(camera, nBottom)], wall, 'rgba(255,174,128,0.28)', 1.2);
      for (const fraction of [0.28, 0.55, 0.78]) {
        strokeLine(ctx, project(camera, { ...fBottom, y: far.height * fraction }), project(camera, { ...nBottom, y: near.height * fraction }), 'rgba(255,190,145,0.18)', 1);
      }
      for (const fraction of [0.2, 0.5, 0.8]) {
        strokeLine(ctx, project(camera, { ...fBottom, x: fBottom.x + side * 35 * fraction }), project(camera, { ...fTop, x: fTop.x - side * 25 * fraction }), 'rgba(10,14,25,0.42)', 2);
      }
      strokeLine(ctx, project(camera, fTop), project(camera, nTop), 'rgba(255,200,135,0.52)', 2);
      if (far.glow > 0.58) {
        strokeLine(ctx, project(camera, { ...fBottom, y: 12 }), project(camera, { ...fTop, y: far.height * 0.72 }), 'rgba(255,107,87,0.72)', 3);
      }
    }
    for (const fraction of [-0.66, -0.33, 0, 0.33, 0.66]) {
      strokeLine(ctx, project(camera, { x: far.width * fraction + far.skew, y: 1, z: far.z }), project(camera, { x: near.width * fraction + near.skew, y: 1, z: near.z }), 'rgba(255,190,145,0.12)', 1);
    }
  }
  drawRunway(ctx, state, camera); drawRescueField(ctx, state, camera, terrain);
}
function drawRunway(ctx, state, camera) {
  const z0 = RUNWAY.z; const z1 = RUNWAY.end; const w = RUNWAY.width / 2;
  const surface = ctx.createLinearGradient(0, HEIGHT * 0.5, 0, HEIGHT);
  surface.addColorStop(0, '#34404a'); surface.addColorStop(1, '#111c29');
  polygon(ctx, [project(camera, {x:-w,y:2,z:z0}), project(camera, {x:w,y:2,z:z0}), project(camera, {x:w,y:2,z:z1}), project(camera, {x:-w,y:2,z:z1})], surface, '#ffc857', 2);
  for (const side of [-1, 1]) {
    strokeLine(ctx, project(camera, {x:side*(w-7),y:3,z:z0}), project(camera, {x:side*(w-7),y:3,z:z1}), '#f4fbff', 2);
    for (let z = z0 + 20; z < z1; z += 58) {
      const p = project(camera, {x:side*(w+9),y:5,z});
      if (p) { ctx.save(); ctx.shadowColor = '#63f3d4'; ctx.shadowBlur = 12; ctx.fillStyle = '#e7f8f5'; ctx.beginPath(); ctx.arc(p.x, p.y, clamp(p.scale * 3, 1.5, 5), 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    }
  }
  for (let z = z0 + 35; z < z1 - 20; z += 74) strokeLine(ctx, project(camera, {x:0,y:4,z}), project(camera, {x:0,y:4,z:z+34}), '#f4fbff', 3);
  for (let i = -3; i <= 3; i += 1) strokeLine(ctx, project(camera, {x:i*17,y:4,z:z0+12}), project(camera, {x:i*17,y:4,z:z0+42}), '#f4fbff', 4);
  const label = project(camera, {x:0,y:5,z:z0+100});
  if (label) { ctx.fillStyle = '#f4fbff'; ctx.font = '700 ' + clamp(label.scale * 22, 12, 42) + 'px monospace'; ctx.textAlign = 'center'; ctx.fillText(RUNWAY.label, label.x, label.y); }
}
function drawRescueField(ctx, state, camera, terrain) {
  const active = state.phase === 'rescue';
  terrain.mirrors.forEach((mirror, index) => {
    if (index % 3 !== 0) return;
    const base = project(camera, {x:mirror.x,y:3,z:mirror.z});
    const top = project(camera, {x:mirror.x,y:18,z:mirror.z});
    if (!base || !top) return;
    const radius = clamp(base.scale * 10, 2, 12);
    ctx.save();
    ctx.fillStyle = active ? 'rgba(99,243,212,0.28)' : 'rgba(255,200,87,0.2)';
    ctx.strokeStyle = active ? 'rgba(99,243,212,0.85)' : 'rgba(255,200,87,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(base.x, base.y, radius * 1.8, radius * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    strokeLine(ctx, base, top, active ? 'rgba(99,243,212,0.65)' : 'rgba(255,200,87,0.45)', 1.5);
    ctx.fillStyle = active ? '#63f3d4' : '#ffc857';
    ctx.beginPath(); ctx.arc(top.x, top.y, clamp(radius * 0.28, 1.5, 3.5), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  const beacon = project(camera, {x:FIELD.x,y:20,z:FIELD.z+80});
  if (active && state.dropProgress > 0 && beacon) {
    ctx.save(); ctx.strokeStyle = 'rgba(99,243,212,0.75)'; ctx.lineWidth = 2; ctx.setLineDash([8,8]);
    ctx.beginPath(); ctx.moveTo(WIDTH/2, HEIGHT*0.72); ctx.lineTo(beacon.x, beacon.y); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
}
export function drawTargets(ctx, state, camera) {
  const route = ROUTES[state.route] || ROUTES.river;
  if (state.phase === 'gates') {
    state.gates.forEach((gate, index) => {
      if (gate.done) return;
      const p = project(camera, gate); if (!p || p.depth > 1900) return;
      const radius = clamp(gate.r * p.scale, 14, 155); const active = index === state.gatesCleared;
      ctx.save(); ctx.translate(p.x, p.y); ctx.shadowColor = active ? route.color : '#ffc857'; ctx.shadowBlur = active ? 24 : 8;
      ctx.strokeStyle = active ? route.color : 'rgba(255,198,109,0.55)'; ctx.lineWidth = active ? 5 : 2;
      ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([9, 9]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, radius + 10, state.elapsed * 0.3, Math.PI * 2 + state.elapsed * 0.3); ctx.stroke(); ctx.setLineDash([]);
      for (const angle of [0, Math.PI/2, Math.PI, Math.PI*1.5]) {
        ctx.beginPath(); ctx.moveTo(Math.cos(angle)*(radius-12), Math.sin(angle)*(radius-12)); ctx.lineTo(Math.cos(angle)*(radius+17), Math.sin(angle)*(radius+17)); ctx.stroke();
      }
      ctx.shadowBlur = 0; ctx.fillStyle = active ? '#f4fbff' : '#ffc857'; ctx.font = '700 13px monospace'; ctx.textAlign = 'center';
      ctx.fillText('RING ' + String(index + 1).padStart(2, '0') + '  //  ' + Math.max(0, Math.round(gate.z - state.plane.z)) + ' M', 0, -radius - 22);
      if (active) { ctx.font = '10px monospace'; ctx.fillStyle = '#ffc857'; ctx.fillText('ALIGN  ·  THROTTLE  ·  COMMIT', 0, radius + 28); }
      ctx.restore();
    });
  }
  if (state.phase === 'rescue') {
    const p = project(camera, {x:FIELD.x,y:30,z:FIELD.z+80});
    if (p) { ctx.save(); ctx.strokeStyle = '#63f3d4'; ctx.lineWidth = 4; ctx.setLineDash([12,8]); ctx.beginPath(); ctx.arc(p.x, p.y, 48, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#e7f8f5'; ctx.font = '700 14px monospace'; ctx.textAlign = 'center'; ctx.fillText('HOLD E // WINCH SURVIVORS', p.x, p.y - 62); ctx.restore(); }
  }
  if (state.phase === 'landing') {
    const p = project(camera, {x:RUNWAY.x,y:12,z:RUNWAY.z});
    if (p) { ctx.save(); ctx.strokeStyle = '#63f3d4'; ctx.lineWidth = 3; ctx.setLineDash([12,8]); ctx.beginPath(); ctx.arc(p.x, p.y, 42, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#e7f8f5'; ctx.font = '700 14px monospace'; ctx.textAlign = 'center'; ctx.fillText('RUNWAY 09  //  GEAR DOWN', p.x, p.y - 55); ctx.restore(); }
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
    const y = dust.y - ((state.elapsed * (10 + dust.s * 2) + dust.p * 30) % 130);
    ctx.fillStyle = 'rgba(255,157,111,' + (0.1 + dust.s * 0.025) + ')'; ctx.fillRect(x, y, dust.s * 2, dust.s);
  }
  if (state.plane.hull < 45) {
    ctx.fillStyle = 'rgba(30,25,35,' + (0.08 + (45 - state.plane.hull) * 0.004) + ')';
    for (let i = 0; i < 5; i += 1) { ctx.beginPath(); ctx.arc(WIDTH * 0.5 + i * 18, HEIGHT * 0.58 - i * 20, 18 + i * 5, 0, Math.PI * 2); ctx.fill(); }
  }
  if (state.hitFlash > 0) { ctx.fillStyle = 'rgba(255,83,75,' + (state.hitFlash * 0.65) + ')'; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
}
