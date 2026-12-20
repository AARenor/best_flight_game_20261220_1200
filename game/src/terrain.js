// Original low-poly storm terrain, runway, delivery rings and world-anchored effects.
import { PALETTE, RUNWAY } from './config.js';
import { project } from './camera.js';
import { clamp, seededRandom } from './random.js';

export function createTerrain(seed) {
  const random = seededRandom(seed * 31 + 7);
  const ridgeSpecs = [
    [2800, 390, '#8198a4'], [2200, 330, '#647f8d'], [1700, 280, '#496b78'],
    [1250, 230, '#315663'], [850, 180, '#244652']
  ];
  const ridges = ridgeSpecs.map(([z, height, color], layer) => {
    const peaks = [];
    for (let i = 0; i <= 18; i += 1) {
      const x = -2400 + i * 270;
      const peak = height * (0.42 + random() * 0.72) + Math.sin(i * 1.7 + layer) * 35;
      peaks.push({ x, y: peak });
    }
    return { z, color, peaks, layer };
  });
  const trees = Array.from({ length: 92 }, () => ({
    x: (random() - 0.5) * 1900, z: 80 + random() * 2600,
    size: 18 + random() * 32, tone: random()
  }));
  const clouds = Array.from({ length: 12 }, () => ({
    x: random() * 1500 - 100, y: 60 + random() * 170,
    scale: 0.55 + random() * 1.1, speed: 0.2 + random() * 0.5
  }));
  const rain = Array.from({ length: 74 }, () => ({
    x: random() * 1280, y: random() * 720, length: 8 + random() * 20, speed: 0.4 + random() * 0.8
  }));
  return { ridges, trees, clouds, rain, phase: random() * Math.PI * 2 };
}
function polygon(ctx, points, fill, stroke = null, width = 1) {
  const valid = points.filter(Boolean);
  if (valid.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(valid[0].x, valid[0].y);
  for (let i = 1; i < valid.length; i += 1) ctx.lineTo(valid[i].x, valid[i].y);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function line(ctx, a, b, color, width = 1) {
  if (!a || !b) return;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}
function text(ctx, value, x, y, size, color, align = 'center') {
  ctx.font = '700 ' + size + 'px Arial, sans-serif';
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}
export function drawSky(ctx, state, camera, terrain) {
  const w = camera.width, h = camera.height;
  const storm = state.selectedMission === 2;
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, storm ? '#101a31' : '#172b48');
  gradient.addColorStop(0.42, storm ? '#3c566d' : '#6f9fae');
  gradient.addColorStop(0.72, storm ? '#9b7f78' : '#e7b67f');
  gradient.addColorStop(1, storm ? '#c18b70' : '#f5d49a');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
  const sunX = w * 0.76 - state.plane.x * 0.05;
  const sunY = h * 0.22;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255,248,203,0.95)');
  glow.addColorStop(0.25, 'rgba(255,214,143,0.45)');
  glow.addColorStop(1, 'rgba(255,190,120,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = storm ? '#d7c4b2' : '#fff4c8'; ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
  for (const cloud of terrain.clouds) {
    const x = ((cloud.x - state.plane.z * cloud.speed + 200) % 1500 + 1500) % 1500 - 100;
    const y = cloud.y + state.plane.y * 0.08;
    ctx.fillStyle = storm ? 'rgba(32,48,68,0.42)' : 'rgba(240,238,216,0.23)';
    ctx.beginPath();
    ctx.ellipse(x, y, 70 * cloud.scale, 17 * cloud.scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 45 * cloud.scale, y - 10 * cloud.scale, 48 * cloud.scale, 20 * cloud.scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 42 * cloud.scale, y + 3 * cloud.scale, 42 * cloud.scale, 13 * cloud.scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (storm) {
    ctx.strokeStyle = 'rgba(196,220,229,0.22)'; ctx.lineWidth = 1;
    for (const drop of terrain.rain) {
      const x = (drop.x + state.elapsed * 90 * drop.speed) % 1280;
      const y = (drop.y + state.elapsed * 240 * drop.speed) % 720;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + drop.length); ctx.stroke();
    }
  }
}
function drawGround(ctx, state, camera) {
  const rows = [3000, 2500, 2050, 1650, 1300, 1000, 760, 540, 340, 170, 0];
  const columns = [-2200, -1100, 0, 1100, 2200];
  for (let r = 0; r < rows.length - 1; r += 1) {
    for (let c = 0; c < columns.length - 1; c += 1) {
      const zA = rows[r] + state.plane.z * 0.08;
      const zB = rows[r + 1] + state.plane.z * 0.08;
      const points = [
        project(camera, { x: columns[c], y: 0, z: zA }), project(camera, { x: columns[c + 1], y: 0, z: zA }),
        project(camera, { x: columns[c + 1], y: 0, z: zB }), project(camera, { x: columns[c], y: 0, z: zB })
      ];
      const colors = state.selectedMission === 2 ? ['#354f55', '#3d5859', '#2e484f', '#465e5b'] : ['#527b73', '#5b8478', '#496f6c', '#62887a'];
      polygon(ctx, points, colors[(r + c) % colors.length], 'rgba(179,205,174,0.12)');
    }
  }
  const left = [], right = [];
  for (const z of rows) {
    const worldZ = z + state.plane.z * 0.08;
    const center = Math.sin(worldZ * 0.004 + state.terrain.phase) * 170;
    left.push(project(camera, { x: center - 72, y: 4, z: worldZ }));
    right.push(project(camera, { x: center + 72, y: 4, z: worldZ }));
  }
  polygon(ctx, left.concat(right.reverse()), '#3b8892', 'rgba(156,238,218,0.35)', 2);
  ctx.strokeStyle = 'rgba(179,238,222,0.28)'; ctx.lineWidth = 2;
  for (let i = 0; i < left.length - 1; i += 1) line(ctx, left[i], left[i + 1], 'rgba(179,238,222,0.28)', 2);
}
function drawRidges(ctx, state, camera) {
  const ordered = state.terrain.ridges.slice().sort((a, b) => b.z - a.z);
  for (const ridge of ordered) {
    const z = ridge.z + state.plane.z * 0.08;
    const peaks = ridge.peaks.map((peak) => project(camera, { x: peak.x, y: peak.y, z }));
    if (peaks.some((point) => !point)) continue;
    const baseLeft = project(camera, { x: -2400, y: -130, z });
    const baseRight = project(camera, { x: 2400, y: -130, z });
    polygon(ctx, peaks.concat([baseRight, baseLeft]), ridge.color, 'rgba(19,43,55,0.35)', 2);
    for (let i = 0; i < peaks.length - 1; i += 1) {
      const base = project(camera, { x: ridge.peaks[i + 1].x, y: -80, z });
      line(ctx, peaks[i], base, 'rgba(202,214,190,0.13)', 1);
      if (i % 2 === 0) polygon(ctx, [peaks[i], peaks[i + 1], base], 'rgba(20,48,57,0.13)');
      if (i % 3 === 0) {
        const snow = { x: (peaks[i].x + peaks[i + 1].x) / 2, y: (peaks[i].y + peaks[i + 1].y) / 2 + 12 };
        polygon(ctx, [peaks[i], peaks[i + 1], snow], 'rgba(224,231,214,0.28)');
      }
    }
  }
}
function drawTrees(ctx, state, camera) {
  const trees = state.terrain.trees.slice().sort((a, b) => b.z - a.z);
  for (const tree of trees) {
    const z = tree.z + state.plane.z * 0.08;
    const base = project(camera, { x: tree.x, y: 0, z });
    const top = project(camera, { x: tree.x, y: tree.size, z });
    if (!base || !top || base.scale < 0.08 || base.scale > 2.8) continue;
    const width = tree.size * base.scale * 0.42;
    line(ctx, base, top, '#403f35', Math.max(1, base.scale * 3));
    polygon(ctx, [{ x: top.x, y: top.y }, { x: top.x - width, y: base.y }, { x: top.x + width, y: base.y }], tree.tone > 0.5 ? '#294f4d' : '#3f6651');
    polygon(ctx, [{ x: top.x, y: top.y + width * 0.7 }, { x: top.x - width * 0.7, y: base.y + width * 0.2 }, { x: top.x + width * 0.7, y: base.y + width * 0.2 }], tree.tone > 0.5 ? '#3d6758' : '#58785a');
  }
}
export function drawRunway(ctx, state, camera) {
  const z0 = RUNWAY.z - RUNWAY.length / 2;
  const z1 = RUNWAY.z + RUNWAY.length / 2;
  const x0 = RUNWAY.x - RUNWAY.width / 2;
  const x1 = RUNWAY.x + RUNWAY.width / 2;
  const corners = [
    project(camera, { x: x0, y: RUNWAY.y, z: z0 }), project(camera, { x: x1, y: RUNWAY.y, z: z0 }),
    project(camera, { x: x1, y: RUNWAY.y, z: z1 }), project(camera, { x: x0, y: RUNWAY.y, z: z1 })
  ];
  polygon(ctx, corners, '#263b48', '#d7cfab', 3);
  for (let z = z0 + 20; z < z1; z += 44) {
    line(ctx, project(camera, { x: 0, y: RUNWAY.y + 1, z }), project(camera, { x: 0, y: RUNWAY.y + 1, z: z + 22 }), '#f5dd9b', 3);
  }
  for (const x of [x0, x1]) {
    for (let z = z0; z <= z1; z += 55) {
      const point = project(camera, { x, y: RUNWAY.y + 5, z });
      if (point) { ctx.fillStyle = '#8df4df'; ctx.beginPath(); ctx.arc(point.x, point.y, Math.max(2, point.scale * 4), 0, Math.PI * 2); ctx.fill(); }
    }
  }
  for (let i = -2; i <= 2; i += 1) {
    const point = project(camera, { x: i * 25, y: RUNWAY.y + 2, z: z0 + 12 });
    if (point) { ctx.fillStyle = '#f5edd5'; ctx.fillRect(point.x - 3 * point.scale, point.y - 2, 6 * point.scale, 4); }
  }
  const label = project(camera, { x: 0, y: RUNWAY.y + 8, z: z0 + 30 });
  if (label) text(ctx, 'RUNWAY 27', label.x, label.y - 12, Math.max(10, 18 * label.scale), '#f5edd5');
}
function drawRing(ctx, camera, ring) {
  const center = project(camera, ring);
  if (!center) return;
  const radius = ring.radius * center.scale;
  if (radius < 5 || radius > 500) return;
  const fuel = ring.kind === 'fuel';
  const color = ring.collected ? '#8df4df' : fuel ? '#8df4df' : '#ffc56e';
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = ring.collected ? 12 : 22;
  ctx.strokeStyle = ring.collected ? 'rgba(141,244,223,0.38)' : color;
  ctx.lineWidth = Math.max(3, radius * 0.07);
  ctx.beginPath(); ctx.ellipse(center.x, center.y, radius, radius * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = ring.collected ? '#8df4df' : '#fff0b5';
  ctx.lineWidth = Math.max(2, radius * 0.025);
  ctx.beginPath(); ctx.ellipse(center.x, center.y, radius * 0.78, radius * 0.64, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring.progress); ctx.stroke();
  ctx.setLineDash([5, 9]);
  ctx.strokeStyle = 'rgba(245,237,213,0.65)';
  ctx.beginPath(); ctx.ellipse(center.x, center.y, radius * 1.13, radius * 0.93, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  line(ctx, { x: center.x - radius * 0.25, y: center.y }, { x: center.x + radius * 0.25, y: center.y }, 'rgba(245,237,213,0.7)', 2);
  line(ctx, { x: center.x, y: center.y - radius * 0.2 }, { x: center.x, y: center.y + radius * 0.2 }, 'rgba(245,237,213,0.7)', 2);
  const label = ring.collected ? (fuel ? 'CACHE' : 'POD') + ' ' + (ring.id + 1) + ' · DELIVERED' : (fuel ? 'FUEL CACHE' : 'RELIEF POD ' + (ring.id + 1)) + ' · ' + Math.round(ring.progress * 100) + '%';
  text(ctx, label, center.x, center.y - radius * 0.98, Math.max(10, Math.min(18, radius * 0.16)), ring.collected ? '#8df4df' : '#fff0b5');
  ctx.restore();
}
function drawRival(ctx, state, camera) {
  const r = state.rival;
  if (!r.active) return;
  const point = project(camera, r);
  if (!point) return;
  const size = clamp(34 * point.scale, 12, 64);
  ctx.save(); ctx.translate(point.x, point.y); ctx.rotate(Math.sin(state.elapsed * 2) * 0.08);
  ctx.fillStyle = r.disabled ? '#65747a' : '#b84f4d';
  ctx.strokeStyle = r.disabled ? '#a7b4b2' : '#ffb06b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -size * 0.35); ctx.lineTo(size * 0.75, 0); ctx.lineTo(size * 0.25, size * 0.35); ctx.lineTo(0, size * 0.18); ctx.lineTo(-size * 0.25, size * 0.35); ctx.lineTo(-size * 0.75, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#172b48'; ctx.fillRect(-size * 0.18, -size * 0.18, size * 0.36, size * 0.28);
  ctx.strokeStyle = '#d7cfab'; ctx.beginPath(); ctx.moveTo(-size, -size * 0.4); ctx.lineTo(size, -size * 0.4); ctx.stroke();
  ctx.restore();
  text(ctx, r.disabled ? 'RIVAL · DISABLED' : 'RIVAL · ' + Math.round(r.hull) + '%', point.x, point.y - size - 12, 12, r.disabled ? '#a7c4c5' : '#ffb06b');
  if (!r.disabled) {
    ctx.fillStyle = 'rgba(16,28,45,0.8)'; ctx.fillRect(point.x - 42, point.y + size + 7, 84, 5);
    ctx.fillStyle = '#ff6f61'; ctx.fillRect(point.x - 42, point.y + size + 7, 84 * (1 - r.attackTimer / 0.7), 5);
  }
}
export function drawLandscape(ctx, state, camera) {
  drawGround(ctx, state, camera);
  drawRidges(ctx, state, camera);
  drawTrees(ctx, state, camera);
  drawRunway(ctx, state, camera);
}
export function drawTargets(ctx, state, camera) {
  for (const ring of state.rings) drawRing(ctx, camera, ring);
  drawRival(ctx, state, camera);
}
export function drawEffects(ctx, state, camera) {
  for (const tracer of state.tracers) {
    const a = project(camera, tracer.from), b = project(camera, tracer.to);
    if (!a || !b) continue;
    ctx.globalAlpha = clamp(tracer.life / tracer.maxLife, 0, 1);
    line(ctx, a, b, tracer.hostile ? '#ff6f61' : '#8df4df', tracer.hostile ? 4 : 3);
    ctx.fillStyle = tracer.hostile ? '#ff6f61' : '#8df4df'; ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const number of state.numbers) {
    const point = project(camera, number);
    if (!point) continue;
    ctx.globalAlpha = clamp(number.life / number.maxLife, 0, 1);
    ctx.font = '900 20px monospace'; ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = '#101c2d'; ctx.strokeText(number.text, point.x, point.y);
    ctx.fillStyle = number.color || PALETTE.cream; ctx.fillText(number.text, point.x, point.y);
  }
  ctx.globalAlpha = 1;
}
