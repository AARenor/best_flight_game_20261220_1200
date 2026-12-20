// Original low-poly archipelago, runway, beacon rings and world-anchored effects.
import { PALETTE, RUNWAY } from './config.js';
import { project } from './camera.js';
import { clamp, seededRandom } from './random.js';

export function createTerrain(seed) {
  const random = seededRandom(seed * 31 + 7);
  const ridges = Array.from({ length: 4 }, (_, layer) => Array.from({ length: 19 }, (_, index) => ({
    x: index * 82 - 120, y: 80 + random() * (150 + layer * 35), width: 100 + random() * 150
  })));
  const clouds = Array.from({ length: 14 }, () => ({ x: random() * 1500 - 100, y: 70 + random() * 220, size: 35 + random() * 90, speed: 0.3 + random() }));
  const trees = Array.from({ length: 85 }, () => ({ x: random() * 1500 - 100, y: 410 + random() * 280, size: 5 + random() * 15 }));
  return { ridges, clouds, trees, river: random() * 240 - 120, stars: Array.from({ length: 70 }, () => ({ x: random() * 1280, y: random() * 300, a: 0.25 + random() * 0.65 })) };
}
function polygon(ctx, points, fill, stroke = null, width = 1) {
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
export function drawSky(ctx, state, camera, terrain) {
  const night = state.contractIndex === 2;
  const gradient = ctx.createLinearGradient(0, 0, 0, 480);
  gradient.addColorStop(0, night ? '#101a38' : '#5f9fbd');
  gradient.addColorStop(0.55, night ? '#293c5b' : '#a7d4d5');
  gradient.addColorStop(1, night ? '#b16f68' : '#f2c48f');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1280, 720);
  if (night) {
    for (const star of terrain.stars) { ctx.globalAlpha = star.a; ctx.fillStyle = '#f5edd5'; ctx.fillRect(star.x, star.y, 2, 2); }
    ctx.globalAlpha = 1;
  }
  const sunX = night ? 1030 : 1010; const sunY = night ? 142 : 156;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 100);
  glow.addColorStop(0, night ? 'rgba(245,237,213,0.9)' : 'rgba(255,244,193,0.95)');
  glow.addColorStop(0.25, night ? 'rgba(245,237,213,0.25)' : 'rgba(255,197,110,0.38)');
  glow.addColorStop(1, 'rgba(255,197,110,0)'); ctx.fillStyle = glow; ctx.fillRect(sunX - 110, sunY - 110, 220, 220);
  ctx.fillStyle = night ? '#f5edd5' : '#fff0b5'; ctx.beginPath(); ctx.arc(sunX, sunY, night ? 25 : 34, 0, Math.PI * 2); ctx.fill();
  for (const cloud of terrain.clouds) {
    const x = ((cloud.x - state.plane.z * cloud.speed * 0.12 + 1600) % 1600) - 160;
    const y = cloud.y + Math.sin(state.plane.z * 0.002 + cloud.x) * 8;
    ctx.globalAlpha = night ? 0.16 : 0.25; ctx.fillStyle = night ? '#a7b4d0' : '#f5edd5';
    ctx.beginPath(); ctx.ellipse(x, y, cloud.size * 1.8, cloud.size * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + cloud.size * 0.55, y - cloud.size * 0.2, cloud.size, cloud.size * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
export function drawLandscape(ctx, state, camera, terrain) {
  const p = state.plane; const horizon = 296;
  const colors = state.contractIndex === 2 ? ['#34445a', '#263b48', '#1b3540', '#122c35'] : ['#6c8f92', '#527b7d', '#315f63', '#1e4b50'];
  for (let layer = 0; layer < terrain.ridges.length; layer += 1) {
    const points = [[-100, horizon + 80]];
    const shift = p.x * (0.08 + layer * 0.04) + p.z * (0.008 + layer * 0.003);
    for (const peak of terrain.ridges[layer]) points.push([peak.x - shift, horizon - peak.y * (0.42 + layer * 0.1)]);
    points.push([1500, horizon + 80]); polygon(ctx, points, colors[layer]);
    ctx.globalAlpha = 0.22; ctx.strokeStyle = '#d7cfab'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
  }
  const ground = ctx.createLinearGradient(0, horizon, 0, 720);
  ground.addColorStop(0, state.contractIndex === 2 ? '#1b3540' : '#3f7775');
  ground.addColorStop(1, state.contractIndex === 2 ? '#0d2029' : '#173f4b');
  ctx.fillStyle = ground; ctx.fillRect(0, horizon, 1280, 720 - horizon);
  ctx.globalAlpha = 0.28; ctx.strokeStyle = '#8df4df'; ctx.lineWidth = 1;
  for (let i = 0; i < 15; i += 1) {
    const y = horizon + Math.pow(i / 15, 1.7) * 430;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y + Math.sin(i + p.z * 0.001) * 5); ctx.stroke();
  }
  for (let i = -8; i <= 8; i += 1) {
    ctx.beginPath(); ctx.moveTo(640 + i * 42 - p.x * 0.1, horizon); ctx.lineTo(640 + i * 170 - p.x * 0.5, 720); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const riverX = 640 + terrain.river - p.x * 0.18;
  polygon(ctx, [[riverX - 35, horizon], [riverX + 40, horizon], [riverX + 190, 720], [riverX - 170, 720]], state.contractIndex === 2 ? '#24465b' : '#4b9a9b', '#8df4df', 2);
  ctx.globalAlpha = 0.35; ctx.strokeStyle = '#d7f5e8';
  for (let i = 0; i < 8; i += 1) { const y = horizon + 35 + i * 47; ctx.beginPath(); ctx.moveTo(riverX - 20 - i * 13, y); ctx.lineTo(riverX + 25 + i * 15, y + 4); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (const tree of terrain.trees) {
    const x = ((tree.x - p.x * 0.3 - p.z * 0.02 + 1600) % 1600) - 160;
    const y = tree.y; const s = tree.size;
    ctx.fillStyle = state.contractIndex === 2 ? '#102b32' : '#1d4c4d';
    polygon(ctx, [[x, y - s * 2.4], [x - s * 0.65, y], [x + s * 0.65, y]], ctx.fillStyle);
    ctx.fillStyle = '#102c35'; ctx.fillRect(x - 1, y, 2, s * 0.7);
  }
  drawRunway(ctx, state, camera);
}
function drawRunway(ctx, state, camera) {
  const z0 = RUNWAY.z; const z1 = RUNWAY.z + RUNWAY.length;
  const a = project(camera, { x: RUNWAY.x - RUNWAY.width / 2, y: RUNWAY.y, z: z0 });
  const b = project(camera, { x: RUNWAY.x + RUNWAY.width / 2, y: RUNWAY.y, z: z0 });
  const c = project(camera, { x: RUNWAY.x + RUNWAY.width / 2, y: RUNWAY.y, z: z1 });
  const d = project(camera, { x: RUNWAY.x - RUNWAY.width / 2, y: RUNWAY.y, z: z1 });
  if (!a || !b || !c || !d) return;
  polygon(ctx, [[d.x, d.y], [c.x, c.y], [b.x, b.y], [a.x, a.y]], '#263b48', '#d7cfab', 3);
  const centerNear = project(camera, { x: RUNWAY.x, y: RUNWAY.y + 1, z: z0 });
  const centerFar = project(camera, { x: RUNWAY.x, y: RUNWAY.y + 1, z: z1 });
  if (centerNear && centerFar) {
    ctx.strokeStyle = '#f5edd5'; ctx.lineWidth = Math.max(2, centerNear.scale * 3); ctx.setLineDash([18, 15]);
    ctx.beginPath(); ctx.moveTo(centerFar.x, centerFar.y); ctx.lineTo(centerNear.x, centerNear.y); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i += 1) {
      const point = project(camera, { x: RUNWAY.x + side * (RUNWAY.width / 2 + 8), y: RUNWAY.y + 4, z: z0 + i * RUNWAY.length / 7 });
      if (point) { ctx.fillStyle = i % 2 ? '#ffc56e' : '#8df4df'; ctx.beginPath(); ctx.arc(point.x, point.y, clamp(point.scale * 3, 2, 7), 0, Math.PI * 2); ctx.fill(); }
    }
  }
  const label = project(camera, { x: RUNWAY.x, y: RUNWAY.y + 2, z: z0 + 45 });
  if (label && label.scale < 2.5) { ctx.fillStyle = '#f5edd5'; ctx.font = '900 ' + clamp(label.scale * 22, 12, 34) + 'px monospace'; ctx.textAlign = 'center'; ctx.fillText(RUNWAY.name, label.x, label.y); }
}
export function drawTargets(ctx, state, camera) {
  const nextRing = state.rings.find((ring) => !ring.collected && !ring.missed && ring.z > state.plane.z - 80);
  for (const ring of state.rings) {
    const point = project(camera, ring); if (!point) continue;
    const radius = clamp(ring.r * point.scale, 12, 230); const squash = 0.58;
    ctx.save(); ctx.translate(point.x, point.y); ctx.scale(1, squash);
    ctx.globalAlpha = ring.collected ? 0.35 : 0.95;
    ctx.strokeStyle = ring.collected ? '#8df4df' : ring.missed ? '#a7c4c5' : '#ffc56e'; ctx.lineWidth = clamp(point.scale * 7, 3, 12);
    ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0; ctx.lineWidth = 2; ctx.setLineDash([8, 12]); ctx.beginPath(); ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore(); ctx.globalAlpha = 1;
    if (ring === nextRing) {
      const text = 'BEACON ' + String(ring.id + 1).padStart(2, '0'); const labelY = point.y - radius * squash - 18;
      ctx.textAlign = 'center'; ctx.font = '900 15px monospace'; ctx.lineWidth = 4; ctx.strokeStyle = '#101c2d'; ctx.strokeText(text, point.x, labelY);
      ctx.fillStyle = '#f5edd5'; ctx.fillText(text, point.x, labelY);
      ctx.font = '12px monospace'; ctx.fillStyle = '#a7c4c5'; ctx.fillText(Math.max(0, Math.round(ring.z - state.plane.z)) + ' M', point.x, point.y + radius * squash + 22);
    }
  }
  const cache = state.cache; const cp = project(camera, cache);
  if (cp && !cache.collected) {
    ctx.save(); ctx.translate(cp.x, cp.y); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#8df4df'; ctx.shadowColor = '#8df4df'; ctx.shadowBlur = 16; ctx.fillRect(-10, -10, 20, 20); ctx.restore();
    ctx.fillStyle = '#8df4df'; ctx.font = '12px monospace'; ctx.textAlign = 'center'; ctx.fillText('FUEL CACHE', cp.x, cp.y - 22);
  }
  const glider = state.glider; const gp = project(camera, glider);
  if (gp && state.plane.z > 1050 && state.plane.z < 1510) {
    ctx.save(); ctx.translate(gp.x, gp.y); ctx.scale(clamp(gp.scale, 0.4, 1.5), clamp(gp.scale, 0.4, 1.5));
    polygon(ctx, [[0, -28], [8, -4], [42, 10], [40, 17], [7, 10], [5, 28], [-5, 28], [-7, 10], [-40, 17], [-42, 10], [-8, -4]], state.rescued ? '#8df4df' : '#f5edd5', '#ef8c55', 2);
    ctx.restore(); ctx.fillStyle = state.rescued ? '#8df4df' : '#ffc56e'; ctx.font = '900 13px monospace'; ctx.textAlign = 'center';
    const gliderLabel = state.rescued ? 'GLIDER SECURED' : 'STRANDED GLIDER // HOLD E'; const gliderLabelX = clamp(gp.x - 220, 330, 950);
    ctx.lineWidth = 4; ctx.strokeStyle = '#101c2d'; ctx.strokeText(gliderLabel, gliderLabelX, gp.y - 42); ctx.fillText(gliderLabel, gliderLabelX, gp.y - 42);
    if (!state.rescued && state.rescueProgress > 0) { ctx.fillStyle = '#101c2d'; ctx.fillRect(gp.x - 55, gp.y + 35, 110, 8); ctx.fillStyle = '#8df4df'; ctx.fillRect(gp.x - 55, gp.y + 35, 110 * state.rescueProgress / 1.4, 8); }
  }
}
export function drawEffects(ctx, state, camera) {
  for (const tracer of state.tracers) {
    const a = project(camera, tracer.from); const b = project(camera, tracer.to); if (!a || !b) continue;
    ctx.globalAlpha = clamp(tracer.life / tracer.maxLife, 0, 1); ctx.strokeStyle = tracer.hostile ? '#ff6f61' : '#8df4df'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const number of state.numbers) {
    const point = project(camera, number); if (!point) continue;
    const alpha = clamp(number.life / number.maxLife, 0, 1);
    ctx.globalAlpha = alpha; ctx.font = '900 20px monospace'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#101c2d'; ctx.strokeText(number.text, point.x, point.y);
    ctx.fillStyle = number.color || PALETTE.cream; ctx.fillText(number.text, point.x, point.y);
  }
  ctx.globalAlpha = 1;
}
