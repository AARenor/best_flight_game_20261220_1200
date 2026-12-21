export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const DURATION = 105;
export const SCREEN = { START: 'start', PLAY: 'play', WIN: 'win', OVER: 'over', PAUSED: 'paused' };
export const PALETTE = {
  ink: '#080f1d', panel: 'rgba(5, 15, 25, 0.88)', line: '#ffc857',
  cream: '#f4fbff', muted: '#9bc7d5', cyan: '#63f3d4', coral: '#ff6b57',
  amber: '#ffc857', sky: '#d98568', blue: '#4fb3d9'
};
export const ROUTES = {
  river: {
    name: 'RIVER RUN', subtitle: 'WIDE RINGS · LOW WIND', multiplier: 1, wind: 0.65, color: '#63f3d4',
    gates: [
      { x: 0, y: 135, z: 430, r: 92, name: 'BASALT' },
      { x: 52, y: 168, z: 790, r: 86, name: 'EMBER' },
      { x: -42, y: 116, z: 1150, r: 82, name: 'CALDERA' }
    ]
  },
  ridge: {
    name: 'RIDGE RUN', subtitle: 'TIGHT RINGS · HIGH WIND', multiplier: 1.35, wind: 1.35, color: '#ffc857',
    gates: [
      { x: -85, y: 155, z: 430, r: 72, name: 'SPIRE' },
      { x: 90, y: 190, z: 790, r: 68, name: 'CROWN' },
      { x: -70, y: 135, z: 1150, r: 64, name: 'CINDER' }
    ]
  }
};
export const GATES = ROUTES.river.gates;
export const FIELD = { x: 0, z: 1480, end: 1740, width: 360 };
export const RUNWAY = { x: 0, z: 1980, end: 2460, width: 150, label: '09' };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const approach = (v, target, amount) => v + clamp(target - v, -amount, amount);
export const lerp = (a, b, t) => a + (b - a) * t;
