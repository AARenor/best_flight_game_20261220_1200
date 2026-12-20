// Canyon geometry, resource limits and flight tuning for FIREBREAK.
export const VIEW = { width: 1280, height: 720, fov: 700, camBack: 58, camUp: 24, horizon: 334 };
export const STEP = 1 / 60;
export const LIMIT = 105;

export const FLIGHT = {
  maxSpeed: 165, stallSpeed: 45, maxFuel: 88, maxHull: 100, maxWater: 100,
  landingSpeed: 100, landingSink: 18, clearance: 3,
  scoopAltitude: 58, dropRange: 190, dropCost: 34,
};

export const FIRE_LAYOUT = [
  { x: 0, y: 115, z: 430, groundY: 70, rx: 86, ry: 58 },
  { x: -95, y: 130, z: 1050, groundY: 85, rx: 86, ry: 58 },
  { x: 85, y: 120, z: 1580, groundY: 75, rx: 86, ry: 58 },
];

export const RUNWAY = { x: 0, start: 2200, end: 3200, width: 220, y: 28, name: '27' };
export const ISLANDS = [
  { x: 0, z: 430, rx: 240, rz: 220, height: 70, ridge: 1 },
  { x: -95, z: 1050, rx: 260, rz: 220, height: 85, ridge: 2 },
  { x: 85, z: 1580, rx: 250, rz: 220, height: 75, ridge: 3 },
  { x: RUNWAY.x, z: 2700, rx: 330, rz: 560, height: RUNWAY.y, runway: true, ridge: 4 },
];
export const FIRE = { interval: 0.7, range: 420 };
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const MONO = 'ui-monospace, "SFMono-Regular", Consolas, monospace';
export const BEST_KEY = 'firebreak.best';
