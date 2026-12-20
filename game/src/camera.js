// Heading- and pitch-aware chase camera shared by every world-space drawing.
import { VIEW } from './config.js';

export const TAU = Math.PI * 2;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function horizonFor(state) {
  return VIEW.horizon + state.plane.pitch * 190;
}

export function createCamera(state) {
  const p = state.plane;
  const sin = Math.sin(p.heading);
  const cos = Math.cos(p.heading);
  const horizon = horizonFor(state);
  function project(x, y, z) {
    const dx = x - p.x;
    const dz = z - p.z;
    const forward = dx * sin + dz * cos;
    const right = dx * cos - dz * sin;
    const depth = forward + VIEW.camBack;
    if (depth < 32) return null;
    const scale = VIEW.fov / depth;
    return {
      x: VIEW.width / 2 + right * scale,
      y: horizon - (y - (p.y + VIEW.camUp)) * scale + right * p.roll * 0.08,
      scale, depth, forward, right,
    };
  }
  return { project, horizon, sin, cos };
}
