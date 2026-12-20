// Shared flight, weather, mission and presentation constants.
export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const MISSION_SECONDS = 110;
export const RIVAL_CYCLE = 0.7;
export const BEST_KEY = 'halcyon-run-cloudseed-best';
export const SCREEN = { TITLE: 'title', PLAY: 'play', PAUSED: 'paused', WIN: 'win', OVER: 'over' };
export const RUNWAY = { x: 0, y: 24, z: 1640, length: 360, width: 168, name: '09' };
export const RING_Z = [350, 750, 1150];
export const CONTRACTS = [
  { name: 'DAWN PATROL', code: 'HR-01', wind: 8, rival: true, fuel: 100, required: 2, brief: 'Three beacons, one stranded glider, one runway.' },
  { name: 'RIVER LIFT', code: 'HR-02', wind: 15, rival: false, fuel: 88, required: 2, brief: 'Cross the river chain and collect the fuel cache.' },
  { name: 'NIGHT RELAY', code: 'HR-03', wind: 20, rival: true, fuel: 78, required: 3, brief: 'A darker corridor with a persistent rival drone.' }
];
export const PALETTE = {
  ink: '#101c2d', panel: 'rgba(12, 27, 43, 0.90)', line: '#6f9ea4',
  cyan: '#8df4df', gold: '#ffc56e', orange: '#ef8c55', red: '#ff6f61',
  cream: '#f5edd5', muted: '#a7c4c5', sky: '#8fc8d4', storm: '#263b48'
};
