// Keyboard and mouse input. Movement is WASD or arrows; Space shoots,
// Shift sprints, P pauses, R restarts, click passes toward the cursor.

export function createInput(canvas) {
  const keys = new Set();
  const mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };
  const pressed = new Set();

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    const key = event.key.toLowerCase();
    if (!keys.has(key)) pressed.add(key);
    keys.add(key);
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.key.toLowerCase());
  });
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.clickX = event.clientX - rect.left;
    mouse.clickY = event.clientY - rect.top;
    mouse.clicked = true;
  });

  return {
    toWorld: null,
    moveVector() {
      let x = 0;
      let y = 0;
      if (keys.has('a') || keys.has('arrowleft')) x -= 1;
      if (keys.has('d') || keys.has('arrowright')) x += 1;
      if (keys.has('w') || keys.has('arrowup')) y -= 1;
      if (keys.has('s') || keys.has('arrowdown')) y += 1;
      if (x !== 0 && y !== 0) {
        x *= Math.SQRT1_2;
        y *= Math.SQRT1_2;
      }
      return { x, y };
    },
    sprinting() {
      return keys.has('shift');
    },
    consumePressed(key) {
      const hit = pressed.has(key);
      if (hit) pressed.delete(key);
      return hit;
    },
    consumeClick() {
      const hit = mouse.clicked;
      mouse.clicked = false;
      return hit ? { x: mouse.clickX, y: mouse.clickY } : null;
    },
    mouse() {
      return mouse;
    },
    endFrame() {
      pressed.clear();
    },
  };
}
