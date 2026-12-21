import { clamp, randomGenerator } from './random.js';
export function createWeather(seed = 1) {
  const rand = randomGenerator((Number(seed) || 1) * 19 + 3);
  return { seed: Number(seed) || 1, time: 0, gust: 0,
    ash: Array.from({ length: 64 }, () => ({ x: rand(), y: rand(), s: 1 + rand() * 3, p: rand() * 6 })) };
}
export function updateWeather(state, dt) {
  const weather = state.weather;
  weather.time += dt;
  weather.gust = Math.sin(weather.time * 0.83 + weather.seed) * 7 + Math.sin(weather.time * 1.91) * 3;
  state.wind = weather.gust * (state.route === 'ridge' ? 1.35 : 0.65);
}
export function drawWeather(ctx, state, width, height) {
  const weather = state.weather;
  if (!weather) return;
  ctx.save(); ctx.lineWidth = 1.2;
  for (const ash of weather.ash) {
    const x = ((ash.x * width + state.elapsed * (22 + ash.s * 8)) % (width + 80)) - 40;
    const y = ((ash.y * height * 0.78 + state.elapsed * (12 + ash.s * 3)) % (height * 0.78)) + 30;
    ctx.strokeStyle = 'rgba(255,190,145,' + (0.1 + ash.s * 0.025) + ')';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10 - weather.gust, y + 4); ctx.stroke();
  }
  ctx.fillStyle = '#ffc857'; ctx.font = '700 11px monospace'; ctx.textAlign = 'left';
  ctx.fillText('CALDERA WIND ' + (state.wind >= 0 ? '+' : '') + state.wind.toFixed(1) + ' KT', 330, 164);
  ctx.fillStyle = 'rgba(99,243,212,0.65)'; ctx.fillRect(330, 172, clamp(Math.abs(state.wind) * 5, 2, 60), 3);
  ctx.restore();
}
