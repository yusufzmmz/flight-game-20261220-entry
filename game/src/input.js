// Keyboard + mouse input: keys held, mouse steer target, one-shot presses drained by main.
export const input = { keys: new Set(), pressed: new Set(), mouseX: 0.5, mouseY: 0.5, mouseDown: false };
export function bindInput(canvas) {
  addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) input.pressed.add(e.code);
    input.keys.add(e.code);
  });
  addEventListener('keyup', (e) => input.keys.delete(e.code));
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) / r.width;
    input.mouseY = (e.clientY - r.top) / r.height;
  });
  canvas.addEventListener('pointerdown', () => { input.mouseDown = true; input.pressed.add('Mouse'); });
  addEventListener('pointerup', () => { input.mouseDown = false; });
}
export const held = (...codes) => codes.some((c) => input.keys.has(c));
export function drainPressed() { const p = new Set(input.pressed); input.pressed.clear(); return p; }
