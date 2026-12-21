export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const DURATION = 105;
export const SCREEN = { START: 'start', PLAY: 'play', WIN: 'win', OVER: 'over', PAUSED: 'paused' };
export const PALETTE = {
  ink: '#071b2c', panel: 'rgba(4, 20, 32, 0.88)', line: '#ffd166',
  cream: '#f4fbff', muted: '#9bc7d5', cyan: '#63f3d4', coral: '#ff6b57',
  amber: '#ffd166', sky: '#80c9e8', blue: '#4fb3d9'
};
export const GATES = [
  { x: 0, y: 135, z: 430, r: 88, name: 'RIDGE' },
  { x: 52, y: 168, z: 790, r: 80, name: 'PASS' },
  { x: -42, y: 116, z: 1150, r: 76, name: 'VALLEY' }
];
export const FIELD = { x: 0, z: 1480, end: 1740, width: 360 };
export const RUNWAY = { x: 0, z: 1980, end: 2460, width: 150 };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const approach = (v, target, amount) => v + clamp(target - v, -amount, amount);
export const lerp = (a, b, t) => a + (b - a) * t;
