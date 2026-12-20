// Keyboard and mouse input; actions are edge-triggered once per frame.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, active: false, down: false, clicked: false };
  const actionFor = (code) => ({
    Enter: 'confirm', Space: 'pulse', KeyE: 'interact', KeyR: 'restart',
    KeyP: 'pause', Escape: 'pause', Digit1: 'one', Digit2: 'two', Digit3: 'three'
  })[code];
  window.addEventListener('keydown', (event) => {
    const action = actionFor(event.code);
    if (action || ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS', 'KeyA', 'KeyD'].includes(event.code)) event.preventDefault();
    if (!keys.has(event.code) && action) pressed.add(action);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  const locate = (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (event.clientX - rect.left) * 1280 / Math.max(1, rect.width);
    mouse.y = (event.clientY - rect.top) * 720 / Math.max(1, rect.height);
    mouse.active = true;
  };
  canvas.addEventListener('mousemove', locate);
  canvas.addEventListener('mousedown', (event) => { locate(event); mouse.down = true; mouse.clicked = true; pressed.add('confirm'); });
  window.addEventListener('mouseup', () => { mouse.down = false; });
  canvas.addEventListener('mouseleave', () => { mouse.active = false; mouse.down = false; });
  return {
    read() {
      const controls = {
        confirm: pressed.has('confirm'), pause: pressed.has('pause'), restart: pressed.has('restart'),
        select: pressed.has('one') ? 0 : pressed.has('two') ? 1 : pressed.has('three') ? 2 : -1,
        throttleUp: keys.has('KeyW') ? 1 : 0, throttleDown: keys.has('KeyS') ? 1 : 0,
        pitch: (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0),
        roll: (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0),
        interact: keys.has('KeyE'), pulse: pressed.has('pulse') || mouse.clicked,
        mouseX: mouse.x, mouseY: mouse.y, mouseActive: mouse.active
      };
      pressed.clear(); mouse.clicked = false;
      return controls;
    },
    reset() { keys.clear(); pressed.clear(); mouse.down = false; mouse.clicked = false; mouse.active = false; }
  };
}
