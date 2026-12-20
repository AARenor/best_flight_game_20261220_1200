// Sky, water, cliff-backed islands, runway and approach lights.
import { ISLANDS, RUNWAY, VIEW } from './config.js';
import { TAU, clamp } from './camera.js';

function ellipse(ctx, x, y, rx, ry, fill, stroke = null, width = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(1, rx), Math.max(1, ry), 0, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}

export function drawSky(ctx, state, camera) {
  const horizon = camera.horizon;
  const sky = ctx.createLinearGradient(0, 0, 0, Math.max(420, horizon + 80));
  sky.addColorStop(0, '#101a38');
  sky.addColorStop(0.42, '#34375d');
  sky.addColorStop(0.78, '#a55f78');
  sky.addColorStop(1, '#f2ae8d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const glow = ctx.createRadialGradient(1000, horizon - 122, 4, 1000, horizon - 122, 250);
  glow.addColorStop(0, 'rgba(255,231,187,0.9)');
  glow.addColorStop(0.2, 'rgba(255,174,143,0.35)');
  glow.addColorStop(1, 'rgba(255,137,139,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(730, 0, 540, Math.max(420, horizon + 40));
  ellipse(ctx, 1000, horizon - 122, 27, 27, '#ffe3b0');
  for (let i = 0; i < 9; i += 1) {
    const x = ((i * 197 + 80) % 1450) - 80 + Math.sin(state.elapsed * 0.03 + i) * 12;
    const y = 82 + (i % 4) * 48 + Math.sin(i * 2.1) * 15;
    ctx.fillStyle = 'rgba(209,174,190,' + (0.07 + (i % 3) * 0.025) + ')';
    ctx.beginPath();
    ctx.ellipse(x, y, 130 + (i % 3) * 35, 14 + (i % 2) * 6, -0.08, 0, TAU);
    ctx.ellipse(x + 70, y - 10, 78, 12, 0.08, 0, TAU);
    ctx.fill();
  }
  // Distant volcanic silhouettes give the horizon a recognizable coastline.
  ctx.fillStyle = 'rgba(40,43,67,0.52)';
  ctx.beginPath();
  ctx.moveTo(0, horizon + 12);
  for (let x = 0; x <= VIEW.width; x += 80) {
    const y = horizon - 18 - ((x * 13) % 67) - Math.sin(x * 0.017) * 18;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width, horizon + 30);
  ctx.closePath();
  ctx.fill();
}

export function drawOcean(ctx, state, camera) {
  const horizon = camera.horizon;
  const ocean = ctx.createLinearGradient(0, horizon, 0, VIEW.height);
  ocean.addColorStop(0, '#635f7d');
  ocean.addColorStop(0.18, '#285573');
  ocean.addColorStop(1, '#082d4b');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, horizon, VIEW.width, VIEW.height - horizon);
  const reflection = ctx.createLinearGradient(0, horizon, 0, VIEW.height);
  reflection.addColorStop(0, 'rgba(255,190,151,0.28)');
  reflection.addColorStop(1, 'rgba(255,190,151,0)');
  ctx.fillStyle = reflection;
  ctx.beginPath();
  ctx.moveTo(970, horizon); ctx.lineTo(1030, horizon); ctx.lineTo(1160, 720); ctx.lineTo(800, 720); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 38; i += 1) {
    const y = horizon + 18 + i * 10;
    if (y > 720) break;
    const x = (i * 173 + 41 + state.elapsed * 3) % 1380 - 50;
    const length = 28 + (i % 5) * 20;
    ctx.strokeStyle = 'rgba(144,213,218,' + (0.07 + (i % 4) * 0.025) + ')';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - length, y);
    ctx.quadraticCurveTo(x, y - 3 - (i % 3), x + length, y);
    ctx.stroke();
  }
}

export function drawIsland(ctx, state, camera, island, index) {
  const top = camera.project(island.x, island.height, island.z);
  const base = camera.project(island.x, 0, island.z);
  if (!top || !base || top.x < -600 || top.x > 1880 || top.y < -300 || top.y > 1000) return;
  const w = island.rx * top.scale;
  const h = Math.max(8, island.rz * top.scale * 0.22);
  const side = Math.max(12, base.y - top.y);
  ctx.save();
  // Dark cliff band reaches the waterline instead of floating like a disc.
  ctx.fillStyle = island.runway ? '#4b4c4d' : '#263f4d';
  ctx.beginPath();
  ctx.ellipse(top.x, top.y + side * 0.52, w, h * 0.62 + side * 0.5, 0, 0, Math.PI);
  ctx.lineTo(top.x - w, top.y + h * 0.1);
  ctx.ellipse(top.x, top.y + h * 0.1, w, h * 0.62, 0, Math.PI, 0, true);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(157,183,174,0.28)';
  ctx.lineWidth = 2;
  for (let j = 0; j < 4; j += 1) {
    const yy = top.y + side * (0.2 + j * 0.17);
    ctx.beginPath(); ctx.moveTo(top.x - w * 0.86, yy); ctx.quadraticCurveTo(top.x, yy + h * 0.3, top.x + w * 0.86, yy); ctx.stroke();
  }
  ellipse(ctx, top.x + 8, base.y + 5, w * 1.04, h * 0.3, 'rgba(3,25,38,0.3)');
  ellipse(ctx, top.x, top.y + h * 0.18, w, h * 0.62, island.runway ? '#77776a' : '#536d63', 'rgba(192,211,181,0.35)', 1.5);
  ellipse(ctx, top.x, top.y, w * 0.94, h * 0.48, island.runway ? '#8b8b70' : '#78906d');
  ellipse(ctx, top.x - w * 0.08, top.y - h * 0.08, w * 0.78, h * 0.32, island.runway ? '#5c7757' : '#315c50');
  // Ridge triangles and trees make each island read as terrain, not a platform.
  for (let j = 0; j < 11; j += 1) {
    const tx = top.x + (((j * 37 + index * 19) % 100) / 100 * 1.3 - 0.65) * w;
    const ty = top.y + (((j * 23 + index * 11) % 100) / 100 * 0.3 - 0.16) * h;
    const size = (10 + (j % 4) * 5) * top.scale;
    ctx.fillStyle = j % 2 ? '#203f3e' : '#3d6850';
    ctx.beginPath();
    ctx.moveTo(tx, ty - size * 1.8);
    ctx.lineTo(tx - size * 0.65, ty + size * 0.35);
    ctx.lineTo(tx + size * 0.65, ty + size * 0.35);
    ctx.closePath(); ctx.fill();
    if (j % 3 === 0) {
      ctx.fillStyle = '#182f35';
      ctx.fillRect(tx - 1, ty, 2, size * 0.7);
    }
  }
  ctx.restore();
}

export function drawTerrain(ctx, state, camera) {
  drawOcean(ctx, state, camera);
  const ordered = ISLANDS.map((island, index) => ({ island, index, depth: island.z - state.plane.z }))
    .sort((a, b) => b.depth - a.depth);
  for (const item of ordered) drawIsland(ctx, state, camera, item.island, item.index);
}

function runwayPoint(camera, x, y, z) {
  return camera.project(x, y, z);
}

export function drawRunway(ctx, state, camera) {
  const p = state.plane;
  const near = Math.max(RUNWAY.start, p.z - 12);
  const far = RUNWAY.end;
  if (far <= near || p.z > RUNWAY.end + 100) return;
  const corners = [
    runwayPoint(camera, RUNWAY.x - RUNWAY.width / 2, RUNWAY.y + 1, near),
    runwayPoint(camera, RUNWAY.x + RUNWAY.width / 2, RUNWAY.y + 1, near),
    runwayPoint(camera, RUNWAY.x + RUNWAY.width / 2, RUNWAY.y + 1, far),
    runwayPoint(camera, RUNWAY.x - RUNWAY.width / 2, RUNWAY.y + 1, far),
  ];
  if (corners.some((corner) => !corner)) return;
  ctx.beginPath();
  ctx.moveTo(corners[0].x, corners[0].y);
  for (let i = 1; i < 4; i += 1) ctx.lineTo(corners[i].x, corners[i].y);
  ctx.closePath();
  ctx.fillStyle = '#202f3d'; ctx.fill();
  ctx.strokeStyle = '#e5cf9c'; ctx.lineWidth = 2; ctx.stroke();
  for (let z = near + 30; z < far; z += 76) {
    const a = runwayPoint(camera, RUNWAY.x, RUNWAY.y + 2, z);
    const b = runwayPoint(camera, RUNWAY.x, RUNWAY.y + 2, Math.min(far, z + 32));
    if (!a || !b) continue;
    ctx.strokeStyle = '#f3e4b5'; ctx.lineWidth = Math.max(1, 4 * a.scale);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  for (let z = near; z <= far; z += 92) {
    for (const side of [-1, 1]) {
      const light = runwayPoint(camera, RUNWAY.x + side * (RUNWAY.width / 2 + 8), RUNWAY.y + 4, z);
      if (!light) continue;
      ctx.fillStyle = side < 0 ? '#ffca7a' : '#8df4e5';
      ctx.beginPath(); ctx.arc(light.x, light.y, Math.max(1.5, 3 * light.scale), 0, TAU); ctx.fill();
    }
  }
  const number = runwayPoint(camera, RUNWAY.x, RUNWAY.y + 3, near + 95);
  if (number && number.scale > 0.35) {
    ctx.save(); ctx.translate(number.x, number.y); ctx.scale(Math.min(2, number.scale), Math.min(1, number.scale * 0.55));
    ctx.font = '800 28px ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#f4e7b5'; ctx.fillText(RUNWAY.name, 0, 0); ctx.restore();
  }
}

export function drawApproach(ctx, state, camera) {
  if (!state.missionComplete || state.plane.z > RUNWAY.start + 100) return;
  for (let z = Math.max(1750, state.plane.z + 80); z < RUNWAY.start; z += 85) {
    const y = RUNWAY.y + 3 + (RUNWAY.start - z) * 0.12;
    const point = camera.project(RUNWAY.x, y, z);
    if (!point) continue;
    ctx.fillStyle = 'rgba(141,244,229,0.75)';
    ctx.beginPath(); ctx.arc(point.x, point.y, Math.max(1.5, 2.5 * point.scale), 0, TAU); ctx.fill();
  }
  const a = camera.project(RUNWAY.x, RUNWAY.y + 80, Math.max(1750, state.plane.z + 100));
  const b = camera.project(RUNWAY.x, RUNWAY.y + 3, RUNWAY.start);
  if (a && b) {
    ctx.strokeStyle = 'rgba(141,244,229,0.35)'; ctx.lineWidth = 1.5; ctx.setLineDash([7, 9]);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
  }
}
