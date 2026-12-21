import { HEIGHT, WIDTH } from './config.js';
import { createCamera } from './camera.js';
import { drawAircraft, drawCockpitFrame } from './aircraft.js';
import { drawEffects, drawLandscape, drawSky, drawTargets } from './terrain.js';
import { drawHud } from './hud.js';
import { drawRival } from './rivals.js';
import { drawWeather } from './weather.js';
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  return { draw(state) {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    const camera = createCamera(state, WIDTH, HEIGHT);
    ctx.save();
    if (state.cameraShake > 0) ctx.translate(Math.sin(state.elapsed * 91) * state.cameraShake * 22, Math.cos(state.elapsed * 77) * state.cameraShake * 15);
    drawSky(ctx, state, camera, state.landscape);
    drawLandscape(ctx, state, camera, state.landscape);
    drawTargets(ctx, state, camera);
    drawRival(ctx, state, camera);
    if (state.cameraMode === 1) drawCockpitFrame(ctx, WIDTH, HEIGHT);
    else drawAircraft(ctx, state, WIDTH, HEIGHT);
    drawEffects(ctx, state, camera, state.landscape);
    drawWeather(ctx, state, WIDTH, HEIGHT);
    ctx.restore();
    const vignette = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, HEIGHT * 0.2, WIDTH / 2, HEIGHT / 2, WIDTH * 0.72);
    vignette.addColorStop(0, 'rgba(4,12,22,0)'); vignette.addColorStop(1, 'rgba(4,12,22,0.42)');
    ctx.fillStyle = vignette; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    drawHud(ctx, state, WIDTH, HEIGHT);
  } };
}
