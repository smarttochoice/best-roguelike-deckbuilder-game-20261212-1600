// Keyboard + mouse: clicks dispatch the topmost hit rectangle render.js
// laid down this frame; keys go to main.js as named actions.
import { hits, mouse } from './render.js';

export function attachInput(canvas, dispatch) {
  const toGame = (ev) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (canvas.width / r.width),
      y: (ev.clientY - r.top) * (canvas.height / r.height),
    };
  };
  canvas.addEventListener('mousemove', (ev) => {
    const p = toGame(ev);
    mouse.x = p.x; mouse.y = p.y;
  });
  canvas.addEventListener('click', (ev) => {
    const p = toGame(ev);
    mouse.x = p.x; mouse.y = p.y;
    for (let i = hits.length - 1; i >= 0; i--) {
      const h = hits[i];
      if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
        dispatch(h.action, h.data);
        return;
      }
    }
    dispatch('empty', p);
  });
  window.addEventListener('keydown', (ev) => {
    if (['Tab', ' '].includes(ev.key)) ev.preventDefault();
    dispatch('key', ev.key);
  });
}
