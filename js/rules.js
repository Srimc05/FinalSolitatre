'use strict';

function canTabDrop(card, col) {
  return canTabDropWithJoker(card, col);
}

function canFoundDrop(card, f) {
  if (card.joker) return false;
  const p = foundations[f];
  if (!p.length) return card.r === 0;
  const top = p[p.length - 1];
  return top.s === card.s && card.r === top.r + 1;
}

function bestFoundation(card) {
  if (card.joker) return -1;
  for (let f = 0; f < 4; f++) if (canFoundDrop(card, f)) return f;
  return -1;
}

function removeSrc(src) {
  if (src.from === 'tableau') {
    tableau[src.col].splice(src.idx, src.cards.length);
    flipTop(src.col);
  } else if (src.from === 'waste') {
    waste.pop();
  }
}

function flipTop(col) {
  const p = tableau[col];
  if (p.length && !p[p.length - 1].up) {
    p[p.length - 1].up = true;
    addScore(5);
    const colEl = document.getElementById('t' + col);
    const cards = colEl.querySelectorAll('.card');
    if (cards.length) cards[cards.length - 1].classList.add('flipping');
  }
}
