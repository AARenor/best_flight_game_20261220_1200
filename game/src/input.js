// Keyboard and mouse input; actions are edge-triggered once per frame.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, active: false, down: false };
  const actionFor = (code) => ({
    Enter: 'confirm', Space: 'pulse', KeyE: 'interact', KeyR: 'restart',
    KeyP: 'pause', Escape: 'pause', KeyC: 'camera',
    Digit1: 'mission1', Digit2: 'mission2', Digit3: 'mission3'
  })[code];
  const onKey = (event, down) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
    if (down && !keys.has(event.code)) {
      const action = actionFor(event.code);
      if (action) pressed.add(action);
    }
    if (down) keys.add(event.code); else keys.delete(event.code);
  };
  const onMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    mouse.active = true;
  };
  const onDown = (event) => { onMove(event); mouse.down = true; pressed.add('confirm'); pressed.add('pulse'); };
  const onUp = () => { mouse.down = false; };
  window.addEventListener('keydown', (event) => onKey(event, true));
  window.addEventListener('keyup', (event) => onKey(event, false));
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mousedown', onDown);
  window.addEventListener('mouseup', onUp);
  canvas.addEventListener('mouseleave', () => { mouse.active = false; mouse.down = false; });
  return {
    mouse,
    takeActions() { const result = {}; for (const name of pressed) result[name] = true; pressed.clear(); return result; },
    controls() {
      const left = keys.has('KeyA') || keys.has('ArrowLeft');
      const right = keys.has('KeyD') || keys.has('ArrowRight');
      const up = keys.has('ArrowUp') || keys.has('KeyI');
      const down = keys.has('ArrowDown') || keys.has('KeyK');
      return {
        steerX: (right ? 1 : 0) - (left ? 1 : 0),
        steerY: (down ? 1 : 0) - (up ? 1 : 0),
        throttleDelta: (keys.has('KeyW') || keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1 : 0) - (keys.has('KeyS') || keys.has('ControlLeft') || keys.has('ControlRight') ? 1 : 0),
        interact: keys.has('KeyE'), pulse: keys.has('Space') || mouse.down,
        mouseX: mouse.x, mouseY: mouse.y, mouseActive: mouse.active
      };
    },
    reset() { keys.clear(); pressed.clear(); mouse.down = false; mouse.active = false; }
  };
}
