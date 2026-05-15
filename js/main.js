'use strict';

document.addEventListener('dblclick', e => {
  if (jokerMode) return;
  const cardEl = e.target.closest('.card.face-up');
  if (!cardEl) return;

  const wasteSlot = document.getElementById('waste-slot');
  if (wasteSlot.contains(cardEl) && waste.length) {
    const card = waste[waste.length - 1];
    if (card.joker) return;
    const f = bestFoundation(card);
    if (f >= 0) {
      pushUndo(); waste.pop(); foundations[f].push(card);
      addMove(); addScore(15);
      advanceObjective('foundation_n'); advanceObjective('moves_n');
      addHistory(`${RANKS[card.r]}${SUITS[card.s]} → Foundation`);
      clearSel(); drag = null; renderAll(); checkWin(); saveGame();
    }
    return;
  }

  for (let col = 0; col < 7; col++) {
    const colEl = document.getElementById('t' + col);
    if (!colEl.contains(cardEl)) continue;
    const els = [...colEl.querySelectorAll('.card')];
    const i = els.indexOf(cardEl);
    if (i < 0 || i !== tableau[col].length - 1) break;
    const card = tableau[col][i];
    if (card.joker || isCardLocked(col, i)) break;
    const f = bestFoundation(card);
    if (f >= 0) {
      pushUndo(); tableau[col].splice(i, 1); flipTop(col);
      foundations[f].push(card);
      addMove(); addScore(15);
      advanceObjective('foundation_n'); advanceObjective('moves_n');
      addHistory(`${RANKS[card.r]}${SUITS[card.s]} → Foundation`);
      clearSel(); drag = null; renderAll(); checkWin(); saveGame();
    }
    break;
  }
});

document.addEventListener('click', e => {
  if (!e.target.closest('.card') && !e.target.closest('.slot') && !e.target.closest('.tab-col')) {
    if (!jokerMode) clearSel();
  }
});

document.addEventListener('keydown', e => {
  if (e.ctrlKey && e.key === 'z')                    { e.preventDefault(); undo(); }
  else if (e.ctrlKey && (e.key === 'y' || e.key === 'Z')) { e.preventDefault(); redo(); }
  else if (e.key === 'h' || e.key === 'H')           hint();
  else if (e.key === 'Escape')                        { if (jokerMode) activateJoker(); else clearSel(); }
  else if (e.key === 'j' || e.key === 'J')           activateJoker();
});

for (let f = 0; f < 4; f++) {
  const slot = document.getElementById('f' + f);
  const ff = f;
  slot.addEventListener('dragover', e => e.preventDefault());
  slot.addEventListener('drop', e => { e.preventDefault(); onFoundationDrop(ff); });
}

loadLS(); loadAch(); loadSettings();

if (loadSave()) {
  renderAll(false); renderHistory(); renderObjectivesPanel(); updJokerBtn();
  startTimer();
  toast('Game Resumed — Welcome Back, Your Majesty', 2200);
} else {
  newGame();
}
