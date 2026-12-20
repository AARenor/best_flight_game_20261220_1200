// Boot, fixed-step input, audio cues and the harness shot entrypoint.
import { BEST_KEY, STEP } from './config.js';
import { createAudio } from './audio.js';
import { CONFIRM, DECOY, PAUSE, RESTART, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import {
  EVENT_CRASH, EVENT_DECOY, EVENT_FIRE, EVENT_HIT, EVENT_INTERCEPTOR_DOWN,
  EVENT_RECOVERY, EVENT_STALL, EVENT_WIN, SCREEN_OVER, SCREEN_PAUSED,
  SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, createWorld,
} from './world.js';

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
let best = 0;
try { best = Number(window.localStorage.getItem(BEST_KEY)) || 0; } catch { best = 0; }
let last = performance.now();
let accumulator = 0;

function announce(message) { status.textContent = message; }
function saveBest() {
  if (world.state.score <= best) return;
  best = world.state.score;
  try { window.localStorage.setItem(BEST_KEY, String(best)); } catch { /* private browsers may disable storage */ }
}
function startFlight() {
  world.reset();
  world.state.screen = SCREEN_PLAY;
  input.resetSteering();
  audio.start();
  announce('Sortie launched. Winch three medical beacons with E, then land on runway 09.');
}
function handleActions() {
  const actions = input.takeActions();
  if (actions & RESTART) { startFlight(); return; }
  if (actions & PAUSE) {
    if (world.state.screen === SCREEN_PLAY) { world.state.screen = SCREEN_PAUSED; announce('Sortie paused.'); }
    else if (world.state.screen === SCREEN_PAUSED) { world.state.screen = SCREEN_PLAY; announce('Sortie resumed.'); }
  }
  if (actions & CONFIRM) {
    if (world.state.screen === SCREEN_TITLE || world.state.screen === SCREEN_WIN || world.state.screen === SCREEN_OVER) startFlight();
    else if (world.state.screen === SCREEN_PAUSED) world.state.screen = SCREEN_PLAY;
  }
  return actions;
}
function handleEvents(events) {
  if (events & EVENT_RECOVERY) audio.recovery();
  if (events & EVENT_FIRE) audio.fire();
  if (events & EVENT_HIT) audio.hit();
  if (events & EVENT_DECOY) audio.decoy();
  if (events & EVENT_INTERCEPTOR_DOWN) announce('Interceptor disabled. Continue the rescue.');
  if (events & EVENT_STALL) announce('Stall warning. Lower the nose and add power.');
  if (events & EVENT_WIN) { saveBest(); audio.win(); announce('Rescue complete. Landing grade ' + world.state.landingGrade + '. Press R or Enter to fly again.'); }
  if (events & EVENT_CRASH) { audio.crash(); announce('Sortie ended: ' + world.state.overReason + '. Press R or Enter to retry.'); }
}
function controls() {
  const p = world.state.plane;
  const throttleInput = input.throttle();
  return {
    throttle: Math.max(0, Math.min(1, p.throttle + throttleInput * STEP * 1.35)),
    pitch: input.pitch(), roll: input.roll(), fire: input.fire(),
    tractor: input.recover(), decoy: false,
  };
}
function frame(now) {
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  input.setScreen(world.state.screen);
  const actions = handleActions();
  if (actions & DECOY) world.state.pendingDecoy = true;
  if (world.state.screen === SCREEN_PLAY) {
    accumulator += dt;
    while (accumulator >= STEP && world.state.screen === SCREEN_PLAY) {
      const current = controls();
      current.decoy = Boolean(world.state.pendingDecoy);
      world.state.pendingDecoy = false;
      world.step(STEP, current);
      handleEvents(world.state.events);
      accumulator -= STEP;
    }
  } else accumulator = 0;
  renderer.draw(world.state, best);
  audio.update(world.state.plane.throttle, world.state.plane.speed, world.state.screen === SCREEN_PLAY);
  requestAnimationFrame(frame);
}

// A read-only status hook is useful when playtesting the actual simulation.
window.__dawnStatus = () => ({
  screen: world.state.screen, score: world.state.score, elapsed: world.state.elapsed,
  beacons: world.state.beaconIndex, x: world.state.plane.x, y: world.state.plane.y,
  z: world.state.plane.z, speed: world.state.plane.speed, fuel: world.state.plane.fuel,
  hull: world.state.plane.hull, reason: world.state.overReason,
});
window.__dawn = { world, startFlight };

if (shot) {
  stageShot(shot, world);
  input.setScreen(world.state.screen);
  renderer.draw(world.state, best);
  announce('Deterministic ' + shot + ' frame, seed ' + seed + '.');
  requestAnimationFrame(() => {
    renderer.draw(world.state, best);
    window.__shotReady = true;
    document.body.dataset.shotReady = 'true';
  });
} else {
  renderer.draw(world.state, best);
  announce('DAWN CURRENT ready. Press Enter or click to launch.');
  requestAnimationFrame(frame);
}
