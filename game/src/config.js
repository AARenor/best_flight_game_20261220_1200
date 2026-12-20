export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const DURATION = 105;
export const SCREEN = { START: 'start', PLAY: 'play', WIN: 'win', OVER: 'over', PAUSED: 'paused' };
export const PALETTE = {
  ink: '#081522', panel: 'rgba(5, 18, 30, 0.88)', line: '#e7a75d',
  cream: '#fff3d6', muted: '#9eb9c4', cyan: '#71f0dc', coral: '#ff795f',
  amber: '#ffc66d', sky: '#e98b72', blue: '#5bb8d8'
};
export const GATES = [
  { x: 0, y: 125, z: 430, r: 82 },
  { x: 42, y: 145, z: 790, r: 78 },
  { x: -38, y: 110, z: 1150, r: 74 }
];
export const FIELD = { x: 0, z: 1480, end: 1740, width: 360 };
export const RUNWAY = { x: 0, z: 1980, end: 2460, width: 150 };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const approach = (v, target, amount) => v + clamp(target - v, -amount, amount);
export const lerp = (a, b, t) => a + (b - a) * t;
