'use strict';

function makeDraggable(el, from, col, idx, cards) {
  el.setAttribute('draggable', 'true');
  el.addEventListener('dragstart', e => {
    drag = { from, col, idx, cards };
    setTimeout(() => el.classList.add('dragging'), 0);
    e.dataTransfer.effectAllowed = 'move';
  });
  el.addEventListener('dragend', () => el.classList.remove('dragging'));
}
