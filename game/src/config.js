// Mission geometry and flight tuning for DAWN CURRENT.
export const VIEW = { width: 1280, height: 720, fov: 620, camBack: 46, camUp: 22 };
export const STEP = 1 / 60;
export const LIMIT = 100;

export const FLIGHT = {
  maxSpeed: 165, stallSpeed: 48, maxFuel: 82, maxHull: 100,
  landingSpeed: 96, landingSink: 18, clearance: 3,
};

export const BEACON_LAYOUT = [
  { x: 0, y: 135, z: 430, rx: 82, ry: 56 },
  { x: -85, y: 155, z: 980, rx: 82, ry: 56 },
  { x: 75, y: 130, z: 1530, rx: 82, ry: 56 },
];

export const RUNWAY = { x: 0, start: 2380, end: 3000, width: 190, y: 34, name: '09' };
export const ISLANDS = [
  { x: -380, z: 650, rx: 230, rz: 270, height: 72 },
  { x: 430, z: 1220, rx: 260, rz: 300, height: 108 },
  { x: -430, z: 1810, rx: 220, rz: 250, height: 66 },
  { x: RUNWAY.x, z: 2690, rx: 270, rz: 430, height: RUNWAY.y, runway: true },
];
export const INTERCEPTOR = { maxHp: 100, interval: 0.7, range: 460 };
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const MONO = 'ui-monospace, "SFMono-Regular", Consolas, monospace';
export const BEST_KEY = 'dawn-current.best';
