import { clamp } from './random.js';
export function createInput(canvas) {
  const keys = new Set(); const taps = new Set();
  let mouseX = 0.5; let mouseY = 0.5; let mouseActive = false;
  const watched = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyW','KeyS','KeyA','KeyD','KeyC','KeyP','KeyR','KeyE','KeyF','KeyG','Digit1','Digit2','Enter']);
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
  canvas.addEventListener('pointerdown', (event) => {
    locate(event);
    if (event.button === 2) taps.add('KeyF');
    else { taps.add('Enter'); taps.add('Pointer'); }
    canvas.focus();
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  const held = (code) => keys.has(code) ? 1 : 0;
  return { read() {
    const left = held('ArrowLeft') + held('KeyA');
    const right = held('ArrowRight') + held('KeyD');
    const result = {
      roll: clamp(right - left + (mouseActive ? (mouseX - 0.5) * 1.5 : 0), -1, 1),
      pitch: clamp(held('ArrowUp') - held('ArrowDown') + (mouseActive ? (0.5 - mouseY) * 1.2 : 0), -1, 1),
      throttle: held('KeyW') - held('KeyS'), brake: held('Space') === 1,
      drop: held('KeyE') === 1, flare: taps.has('KeyF'), gear: taps.has('KeyG'),
      confirm: taps.has('Enter'), click: taps.has('Pointer'), pause: taps.has('KeyP'), restart: taps.has('KeyR'),
      camera: taps.has('KeyC'), route: taps.has('Digit1') ? 'river' : (taps.has('Digit2') ? 'ridge' : null),
      mouseActive, mouseX, mouseY
    };
    taps.clear(); return result;
  } };
}
