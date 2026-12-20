import { clamp } from './random.js';
export function createInput(canvas) {
  const keys = new Set();
  const taps = new Set();
  let mouseX = 0.5;
  let mouseY = 0.5;
  let mouseActive = false;
  const watched = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyC', 'KeyP', 'KeyR', 'Enter']);
  const locate = (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    mouseY = clamp((event.clientY - rect.top) / rect.height, 0, 1);
    mouseActive = true;
  };
  window.addEventListener('keydown', (event) => {
    if (watched.has(event.code)) event.preventDefault();
    if (!keys.has(event.code)) taps.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  canvas.addEventListener('pointermove', locate);
  canvas.addEventListener('pointerdown', (event) => { locate(event); taps.add('Enter'); canvas.focus(); });
  window.addEventListener('blur', () => keys.clear());
  const held = (code) => keys.has(code) ? 1 : 0;
  return { read() {
    const left = held('ArrowLeft') + held('KeyA');
    const right = held('ArrowRight') + held('KeyD');
    const up = held('ArrowUp');
    const down = held('ArrowDown');
    const mouseRoll = mouseActive ? (mouseX - 0.5) * 1.5 : 0;
    const mousePitch = mouseActive ? (0.5 - mouseY) * 1.2 : 0;
    const result = {
      roll: clamp(right - left + mouseRoll, -1, 1),
      pitch: clamp(up - down + mousePitch, -1, 1),
      throttle: held('KeyW') - held('KeyS'),
      brake: held('Space') === 1,
      confirm: taps.has('Enter'), pause: taps.has('KeyP'), restart: taps.has('KeyR'),
      camera: taps.has('KeyC'), mouseActive, mouseX, mouseY
    };
    taps.clear();
    return result;
  } };
}
