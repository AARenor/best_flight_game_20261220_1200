// Compose the chase view in a fixed order so every shot is reproducible.
import { HEIGHT, WIDTH } from './config.js';
import { createCamera } from './camera.js';
import { drawAircraft, drawRival } from './aircraft.js';
import { drawEffects, drawLandscape, drawSky, drawTargets } from './terrain.js';
import { drawHud } from './hud.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state) {
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      const camera = createCamera(state, WIDTH, HEIGHT);
      ctx.save();
      if (state.cameraShake > 0) ctx.translate(Math.sin(state.elapsed * 91) * state.cameraShake * 22, Math.cos(state.elapsed * 77) * state.cameraShake * 14);
      drawSky(ctx, state, camera, state.terrain);
      drawLandscape(ctx, state, camera, state.terrain);
      drawTargets(ctx, state, camera);
      drawRival(ctx, state, camera);
      drawAircraft(ctx, state, WIDTH, HEIGHT);
      drawEffects(ctx, state, camera);
      ctx.restore();
      const vignette = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, HEIGHT * 0.2, WIDTH / 2, HEIGHT / 2, WIDTH * 0.72);
      vignette.addColorStop(0, 'rgba(7,18,28,0)'); vignette.addColorStop(1, 'rgba(7,18,28,0.32)');
      ctx.fillStyle = vignette; ctx.fillRect(0, 0, WIDTH, HEIGHT);
      drawHud(ctx, state, WIDTH, HEIGHT);
    }
  };
}
