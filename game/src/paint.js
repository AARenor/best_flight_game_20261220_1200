// Shared canvas primitives for the game's original instrument and vehicle art.
import { FONT, MONO } from './config.js';

export function rounded(ctx, x, y, w, h, radius) {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function label(ctx, value, x, y, size, color, align = 'left', weight = '400', family = FONT) {
  ctx.font = weight + ' ' + size + 'px ' + family;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

export function panel(ctx, x, y, w, h, title, accent = '#79e2e7') {
  rounded(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(7, 20, 38, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(150, 224, 231, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, 4, h);
  label(ctx, title, x + 16, y + 23, 12, accent, 'left', '700', MONO);
  ctx.fillStyle = 'rgba(150, 224, 231, 0.16)';
  ctx.fillRect(x + 16, y + 32, w - 32, 1);
}

export function bar(ctx, x, y, w, value, color, back = 'rgba(255,255,255,0.12)') {
  rounded(ctx, x, y, w, 8, 4);
  ctx.fillStyle = back;
  ctx.fill();
  rounded(ctx, x, y, Math.max(2, w * Math.max(0, Math.min(1, value))), 8, 4);
  ctx.fillStyle = color;
  ctx.fill();
}
