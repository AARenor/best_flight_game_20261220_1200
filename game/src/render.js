// Compose the storm-coast world, vehicles, mission markers and flown HUD.
import { VIEW } from './config.js';
import { createCamera } from './camera.js';
import { drawApproach, drawRunway, drawSky, drawTerrain } from './terrain.js';
import { drawMissionTargets } from './mission.js';
import { drawAircraft, drawEffects, drawInterceptor, drawReticle } from './aircraft.js';
import { drawHud, drawPause, drawResult, drawTitle } from './hud.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_TITLE, SCREEN_WIN } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(state, best) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    const camera = createCamera(state);
    drawSky(ctx, state, camera);
    drawTerrain(ctx, state, camera);
    drawRunway(ctx, state, camera);
    drawApproach(ctx, state, camera);
    drawMissionTargets(ctx, state, camera);
    drawInterceptor(ctx, state, camera);
    drawEffects(ctx, state, camera);
    drawAircraft(ctx, state);
    drawReticle(ctx, state, camera);
    drawHud(ctx, state, best);
    if (state.screen === SCREEN_TITLE) drawTitle(ctx);
    if (state.screen === SCREEN_WIN || state.screen === SCREEN_OVER) drawResult(ctx, state);
    if (state.screen === SCREEN_PAUSED) drawPause(ctx);
  }
  return { draw };
}
