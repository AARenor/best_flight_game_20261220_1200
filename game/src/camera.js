// A stable chase camera and one perspective projection for every world object.
export function createCamera(state, width, height) {
  const plane = state.plane;
  return {
    x: plane.x * 0.28,
    y: plane.y + 96,
    z: plane.z - 340,
    width, height,
    horizon: height * 0.41,
    focal: 780
  };
}
export function project(camera, point) {
  const depth = point.z - camera.z;
  if (depth <= 24) return null;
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
