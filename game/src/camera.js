import { clamp } from './random.js';
export function createCamera(state, width, height) {
  const plane = state.plane;
  const cockpit = state.cameraMode === 1;
  return {
    x: plane.x * (cockpit ? 0.92 : 0.28),
    y: plane.y + (cockpit ? 18 : 82),
    z: plane.z - (cockpit ? 38 : 430),
    width, height,
    horizon: height * (cockpit ? 0.42 : 0.36),
    focal: cockpit ? 880 : 820
  };
}
export function project(camera, point) {
  const depth = point.z - camera.z;
  if (depth < 42) return null;
  const scale = camera.focal / depth;
  return {
    x: camera.width * 0.5 + (point.x - camera.x) * scale,
    y: camera.horizon + (camera.y - point.y) * scale,
    scale, depth
  };
}
export function projectedLine(camera, a, b) {
  const pa = project(camera, a);
  const pb = project(camera, b);
  return pa && pb ? { a: pa, b: pb } : null;
}
export function visibleScale(camera, point) {
  const p = project(camera, point);
  return p ? clamp(p.scale, 0.05, 4) : 0;
}
