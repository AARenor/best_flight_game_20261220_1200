// Mission geometry and flight tuning for NIMBUS VEIL.
export const VIEW = { width: 1280, height: 720, fov: 700, camBack: 58, camUp: 24, horizon: 334 };
export const STEP = 1 / 60;
export const LIMIT = 105;

export const FLIGHT = {
  maxSpeed: 165, stallSpeed: 45, maxFuel: 88, maxHull: 100,
  landingSpeed: 100, landingSink: 18, clearance: 3,
};

export const BEACON_LAYOUT = [
  { x: 0, y: 140, z: 430, rx: 86, ry: 58 },
  { x: -95, y: 155, z: 960, rx: 86, ry: 58 },
  { x: 85, y: 135, z: 1490, rx: 86, ry: 58 },
];

export const RUNWAY = { x: 0, start: 2200, end: 3200, width: 220, y: 28, name: '27' };
export const ISLANDS = [
  { x: -420, z: 600, rx: 280, rz: 320, height: 95, ridge: 1 },
  { x: 450, z: 1200, rx: 300, rz: 340, height: 130, ridge: 2 },
  { x: -480, z: 1800, rx: 260, rz: 300, height: 85, ridge: 3 },
  { x: RUNWAY.x, z: 2700, rx: 330, rz: 560, height: RUNWAY.y, runway: true, ridge: 4 },
];
export const INTERCEPTOR = { maxHp: 100, interval: 0.7, range: 480 };
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const MONO = 'ui-monospace, "SFMono-Regular", Consolas, monospace';
export const BEST_KEY = 'nimbus-veil.best';
