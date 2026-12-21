import { SCREEN, STEP } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, flightStatus, startFlight, updateWorld } from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const parsedSeed = Number.parseInt(params.get('seed') || '1', 10);
const seed = Number.isFinite(parsedSeed) ? parsedSeed : 1;
const shot = params.get('shot');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const audio = createAudio();
let last = 0; let accumulator = 0;
function announce(message) { status.textContent = message; }
function launch() {
  audio.start(); startFlight(world); accumulator = 0;
  announce('Northstar Post airborne. Fly waypoints, hold E at the depot, press F for decoy, land on runway 09.');
}
function handleGlobal(controls) {
  if (controls.restart) { launch(); return true; }
  if (controls.camera) { world.cameraMode = world.cameraMode === 0 ? 1 : 0; announce('Camera ' + (world.cameraMode ? 'cockpit' : 'chase') + '.'); return true; }
  if (controls.pause && (world.screen === SCREEN.PLAY || world.screen === SCREEN.PAUSED)) {
    world.screen = world.screen === SCREEN.PAUSED ? SCREEN.PLAY : SCREEN.PAUSED;
    announce(world.screen === SCREEN.PAUSED ? 'Paused.' : 'Resumed.'); return true;
  }
  if (controls.confirm && world.screen !== SCREEN.PLAY && world.screen !== SCREEN.PAUSED) { launch(); return true; }
  return false;
}
function frame(now) {
  const delta = last ? Math.min(0.08, (now - last) / 1000) : STEP;
  last = now; accumulator += delta;
  const controls = input.read(); const changed = handleGlobal(controls);
  if (!changed && world.screen === SCREEN.PLAY) {
    while (accumulator >= STEP) {
      const events = updateWorld(world, controls, STEP);
      for (const event of events) audio.cue(event);
      accumulator -= STEP;
    }
  } else accumulator = 0;
  audio.update(world.plane.throttle, world.plane.speed, world.screen === SCREEN.PLAY);
  renderer.draw(world);
  if (world.screen === SCREEN.PLAY) announce('Flying Northstar Post. ' + flightStatus(world).phase + '.');
  requestAnimationFrame(frame);
}
window.__northstarStatus = () => flightStatus(world);
window.__flightStatus = window.__northstarStatus;
window.__northstar = { world, state: world, renderer, startFlight: launch, updateWorld: (controls) => updateWorld(world, controls, STEP) };
if (shot) {
  stageShot(shot, world); renderer.draw(world);
  announce('Deterministic ' + shot + ' frame, seed ' + seed + '.');
  requestAnimationFrame(() => { renderer.draw(world); window.__shotReady = true; document.body.dataset.shotReady = 'true'; });
} else {
  renderer.draw(world); announce('Northstar Post ready. Press Enter or click to launch.'); requestAnimationFrame(frame);
}
