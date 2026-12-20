export function createInput(canvas) {
  const keys = new Set();
  const taps = new Set();
  let mouseX = 0;
  let mouseY = 0;
  let mouseActive = false;
  const watched = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyS', 'KeyC', 'KeyP', 'KeyR', 'Enter']);
  window.addEventListener('keydown', (event) => {
    if (watched.has(event.code)) event.preventDefault();
    if (!keys.has(event.code)) taps.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
    mouseY = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    mouseActive = true;
  });
  canvas.addEventListener('pointerleave', () => { mouseActive = false; });
  canvas.addEventListener('pointerdown', () => taps.add('Enter'));
  return { read() {
    const held = (code) => keys.has(code) ? 1 : 0;
    const result = {
      roll: held('ArrowRight') - held('ArrowLeft') + (mouseActive ? mouseX * 0.85 : 0),
      pitch: held('ArrowUp') - held('ArrowDown') + (mouseActive ? -mouseY * 0.75 : 0),
      throttle: held('KeyW') - held('KeyS'),
      brake: held('Space') === 1,
      confirm: taps.has('Enter'), pause: taps.has('KeyP'), restart: taps.has('KeyR'),
      camera: taps.has('KeyC'), mouseActive, mouseX, mouseY
    };
    taps.clear();
    return result;
  } };
}