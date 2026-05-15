'use strict';

function initJokers() {
  jokers = [];
  const count = Math.random() < 0.3 ? 0 : Math.random() < 0.5 ? 1 : 2;
  for (let i = 0; i < count; i++) {
    jokers.push({ id: i, available: false, placed: false, used: false });
  }
  jokers.forEach(j => {
    const pos = rnd(0, stock.length - 1);
    stock.splice(pos, 0, { joker: true, jokerId: j.id, up: false });
  });
}

function getJokerObj(jokerId) {
  return jokers.find(j => j.id === jokerId);
}

function onJokerDrawn(card) {
  const j = getJokerObj(card.jokerId);
  if (j && !j.available && !j.used) {
    j.available = true;
    updJokerBtn();
    showJokerPanel(true);
    toast('🃏 A Joker has appeared! Use it wisely.', 2500);
  }
}

function updJokerBtn() {
  const btn = document.getElementById('btn-joker');
  if (!btn) return;
  const avail = jokers.filter(j => j.available && !j.used && !j.placed);
  btn.disabled = avail.length === 0 || jokerMode;
  btn.textContent = `🃏 Joker (${avail.length})`;
  btn.classList.toggle('joker-active', jokerMode);
  showJokerPanel(avail.length > 0 || jokerMode);
}

function showJokerPanel(show) {
  const panel = document.getElementById('joker-panel');
  if (!panel) return;
  panel.classList.toggle('show', show);
}

function activateJoker() {
  if (jokerMode) {
    jokerMode = false;
    activeJoker = null;
    clearSel();
    updJokerBtn();
    toast('Joker cancelled');
    renderAll();
    return;
  }
  const avail = jokers.find(j => j.available && !j.used && !j.placed);
  if (!avail) return;
  jokerMode = true;
  activeJoker = avail;
  clearSel();
  updJokerBtn();
  toast('🃏 Joker active — click any tableau column or card to place', 2500);
  renderAll();
}

function placeJokerOnCol(col) {
  if (!jokerMode || !activeJoker) return;
  pushUndo();
  const jokerCard = { joker: true, jokerId: activeJoker.id, up: true };
  tableau[col].push(jokerCard);
  activeJoker.placed = true;
  activeJoker.available = false;
  jokerMode = false;
  const prevJoker = activeJoker;
  activeJoker = null;
  addMove();
  addScore(0);
  addHistory(`🃏 Joker placed on Column ${col + 1}`);
  unlockAch('joker_used');
  prevJoker.used = false;
  updJokerBtn();
  renderAll();
  saveGame();
}

function canTabDropWithJoker(card, col) {
  const p = tableau[col];
  if (!p.length) return card.r === 12 || (card.joker === true);
  const top = p[p.length - 1];
  if (top.joker) return true;
  if (card.joker) return true;
  return isRed(card.s) !== isRed(top.s) && card.r === top.r - 1;
}

function checkWasteForJoker() {
  if (waste.length && waste[waste.length - 1].joker) {
    onJokerDrawn(waste[waste.length - 1]);
  }
}

function onJokerWasteClick(card) {
  const j = getJokerObj(card.jokerId);
  if (!j || !j.available) return;
  if (!jokerMode) activateJoker();
}

function onJokerTabClick(col, i) {
  if (jokerMode) { placeJokerOnCol(col); return; }
  clearSel();
  sel = { from: 'tableau', col, idx: i, cards: tableau[col].slice(i) };
  const colEl = document.getElementById('t' + col);
  const els = colEl.querySelectorAll('.card');
  for (let x = i; x < els.length; x++) els[x].classList.add('selected');
}
