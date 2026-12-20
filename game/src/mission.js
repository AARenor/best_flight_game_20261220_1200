// Relay target rings, recovery progress and distance callouts.
import { MONO } from './config.js';
import { TAU, clamp } from './camera.js';
import { bar, label } from './paint.js';

export function drawBeacon(ctx, state, camera, beacon, index) {
  if (beacon.collected) return;
  const point = camera.project(beacon.x, beacon.y, beacon.z);
  if (!point || point.x < -180 || point.x > 1460 || point.y < -180 || point.y > 900) return;
  const active = index === state.beaconIndex;
  const radius = clamp(54 * point.scale, 17, 82);
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.strokeStyle = active ? '#8df4e5' : 'rgba(141,244,229,0.32)';
  ctx.lineWidth = active ? 3 : 1.5;
  ctx.shadowColor = active ? '#65e5e0' : 'transparent';
  ctx.shadowBlur = active ? 20 : 0;
  ctx.beginPath(); ctx.ellipse(0, 0, radius, radius * 0.56, 0, 0, TAU); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.setLineDash([6, 8]);
  ctx.beginPath(); ctx.ellipse(0, 0, radius * 0.72, radius * 0.38, 0, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = active ? '#d8fff1' : '#8db5ae';
  ctx.fillRect(-5, -radius * 0.95, 10, radius * 0.58);
  ctx.fillStyle = '#ffca7a';
  ctx.beginPath(); ctx.arc(0, -radius * 0.98, 5, 0, TAU); ctx.fill();
  if (active) {
    const distance = Math.round(Math.hypot(state.plane.x - beacon.x, state.plane.y - beacon.y, state.plane.z - beacon.z));
    label(ctx, 'RELAY 0' + (index + 1), 0, -radius - 25, 15, '#d8fff1', 'center', '800', MONO);
    label(ctx, distance + ' M', 0, -radius - 7, 13, '#ffca7a', 'center', '800', MONO);
    if (beacon.progress > 0) {
      bar(ctx, -radius, radius * 0.72, radius * 2, beacon.progress, '#8df4e5');
      label(ctx, 'RECOVER ' + Math.round(beacon.progress * 100) + '%', 0, radius * 0.72 + 25, 12, '#d8fff1', 'center', '700', MONO);
    }
  }
  ctx.restore();
}

export function drawMissionTargets(ctx, state, camera) {
  for (let i = 0; i < state.beacons.length; i += 1) drawBeacon(ctx, state, camera, state.beacons[i], i);
}
