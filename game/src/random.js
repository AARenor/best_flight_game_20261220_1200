export function randomGenerator(seed) {
  let value = (Number(seed) || 1) >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const approach = (v, target, amount) => v + clamp(target - v, -amount, amount);
export const wrapAngle = (angle) => ((angle % 360) + 360) % 360;
export const formatNumber = (value) => String(Math.round(value)).padStart(3, '0');