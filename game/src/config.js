export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const DURATION = 110;
export const SCREEN = { START: 'start', PLAY: 'play', WIN: 'win', OVER: 'over', PAUSED: 'paused' };
export const PALETTE = {
  ink: '#111a2d', panel: 'rgba(12, 24, 39, 0.88)', line: '#d79b62',
  cream: '#fff1d2', muted: '#b7c6c9', cyan: '#77e0d1', coral: '#ff8b68',
  amber: '#ffc56e', sky: '#e98b70'
};
export const GATES = [
  { x: 0, y: 120, z: 440 },
  { x: 35, y: 130, z: 820 },
  { x: -25, y: 115, z: 1200 }
];
export const FIELD = { x: 0, z: 1580, end: 1830, width: 320 };
export const RUNWAY = { x: 0, z: 2060, end: 2550, width: 120 };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const approach = (v, target, amount) => v + clamp(target - v, -amount, amount);