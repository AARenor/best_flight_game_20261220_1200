// Browser boot, fixed-step loop, audio cues and deterministic shot entrypoint.
import { BEST_KEY, SCREEN, STEP } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, flightStatus } from './world.js';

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
let last = performance.now();
let accumulator = 0;
try { best = Number(window.localStorage.getItem(BEST_KEY)) || 0; } catch { best = 0; }
function announce(message) { status.textContent = message; }
function startFlight() {
  world.reset();
  world.state.screen = SCREEN.PLAY;
  input.reset();
  audio.start();
  announce(world.state.contract.name + ' launched. Deliver the manifest, then land on runway 27.');
}
function handleActions(actions) {
  if (actions.restart) { startFlight(); return; }
  if (actions.mission1 || actions.mission2 || actions.mission3) {
    const selected = actions.mission1 ? 0 : actions.mission2 ? 1 : 2;
    world.state.selectedMission = selected;
    world.reset();
    announce(world.state.contract.name + ' selected. Press Enter to launch.');
    return;
  }
  if (actions.pause) {
    if (world.state.screen === SCREEN.PLAY) world.state.screen = SCREEN.PAUSED;
    else if (world.state.screen === SCREEN.PAUSED) world.state.screen = SCREEN.PLAY;
  }
  if (actions.camera) world.state.cameraMode = world.state.cameraMode ? 0 : 1;
  if (actions.confirm && [SCREEN.TITLE, SCREEN.WIN, SCREEN.OVER].includes(world.state.screen)) startFlight();
  else if (actions.confirm && world.state.screen === SCREEN.PAUSED) world.state.screen = SCREEN.PLAY;
}
function handleEvents(events) {
  for (const event of events) {
    if (event === 'damage' || event === 'crash') audio.cue('hit');
    else if (event === 'win' || event === 'corridor') audio.cue('win');
    else audio.cue('cue');
    if (event === 'win') {
      best = Math.max(best, world.state.score);
      try { window.localStorage.setItem(BEST_KEY, String(best)); } catch { /* storage is optional */ }
      announce('Contract complete. Landing grade ' + world.state.landingGrade + '.');
    }
    if (event === 'crash') announce(world.state.overReason + '. Press R or Enter to retry.');
  }
}
function frame(now) {
  const dt = Math.min(0.08, Math.max(0, (now - last) / 1000));
  last = now;
  handleActions(input.takeActions());
  if (world.state.screen === SCREEN.PLAY) {
    accumulator += dt;
    while (accumulator >= STEP && world.state.screen === SCREEN.PLAY) {
      world.step(STEP, input.controls());
      handleEvents(world.state.events);
      accumulator -= STEP;
    }
  } else accumulator = 0;
  renderer.draw(world.state);
  audio.update(world.state.plane.throttle, world.state.plane.speed, world.state.screen === SCREEN.PLAY, world.state.weather.wind);
  requestAnimationFrame(frame);
}
window.__emberpostStatus = () => flightStatus(world.state);
window.__emberpost = { world, startFlight, renderer };
if (shot) {
  stageShot(shot, world);
  renderer.draw(world.state);
  announce('Deterministic ' + shot + ' frame, seed ' + seed + '.');
  requestAnimationFrame(() => {
    renderer.draw(world.state);
    window.__shotReady = true;
    document.body.dataset.shotReady = 'true';
  });
} else {
  renderer.draw(world.state);
  announce('EMBERPOST ready. Press Enter or click to launch.');
  requestAnimationFrame(frame);
}
