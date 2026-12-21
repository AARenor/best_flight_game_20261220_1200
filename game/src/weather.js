import { clamp } from './random.js';

export function createWeather(seed = 1) {
  return { seed: Number(seed) || 1, time: 0, gust: 0 };
}
export function updateWeather(state, dt) {
  const weather = state.weather;
  weather.time += dt;
  weather.gust = Math.sin(weather.time * 0.83 + weather.seed) * 7 + Math.sin(weather.time * 1.91) * 3;
  state.wind = weather.gust;
}
export function drawWeather(ctx, state, width, height) {
  const weather = state.weather;
  if (!weather) return;
  ctx.save();
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 34; i += 1) {
    const x = (i * 173 + state.elapsed * (38 + i % 5 * 9)) % (width + 100) - 50;
    const y = (i * 97 + state.elapsed * (22 + i % 4 * 7)) % (height * 0.72) + 40;
    ctx.strokeStyle = 'rgba(230,250,255,' + (0.12 + (i % 4) * 0.035) + ')';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 13 - weather.gust, y + 5); ctx.stroke();
  }
  ctx.fillStyle = '#d9f7ff'; ctx.font = '700 11px monospace'; ctx.textAlign = 'left';
  ctx.fillText('CROSSWIND ' + (weather.gust >= 0 ? '+' : '') + weather.gust.toFixed(1) + ' KT', 330, 164);
  ctx.fillStyle = 'rgba(99,243,212,0.65)'; ctx.fillRect(330, 172, clamp(Math.abs(weather.gust) * 5, 2, 60), 3);
  ctx.restore();
}
