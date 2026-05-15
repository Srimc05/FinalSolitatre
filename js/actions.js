'use strict';

function clearSel() {
  sel = null;
  document.querySelectorAll('.card.selected').forEach(e => e.classList.remove('selected'));
}

function drawStock() {
  clearSel();
  if (jokerMode) { toast('Cancel Joker first (click 🃏 Joker button)'); return; }
  pushUndo();
  if (!stock.length) {
    if (!waste.length) { undoStack.pop(); updUndoBtns(); return; }
    stock = [...waste].reverse().map(c => { c.up = false; return c; });
    waste = [];
    addScore(-100);
    toast('Stock Recycled (−100)');
  } else {
    const n = drawMode === 3 ? Math.min(3, stock.length) : 1;
    for (let i = 0; i < n; i++) { const c = stock.pop(); c.up = true; waste.push(c); }
  }
  addMove();
  addHistory(`Drew ${drawMode === 3 ? 'three' : 'one'} from stock`);
  advanceObjective('draw_stock_n', 1);
  checkWasteForJoker();
  renderStock(); renderWaste();
  saveGame();
}

function onWasteClick(card) {
  if (jokerMode) { toast('Place joker first, or cancel it'); return; }
  if (sel) { clearSel(); return; }
  sel = { from: 'waste', col: null, idx: waste.length - 1, cards: [card] };
  document.getElementById('waste-slot').querySelector('.wc0')?.classList.add('selected');
}

function doSelectTab(col, idx) {
  if (isCardLocked(col, idx)) return;
  const cards = tableau[col].slice(idx);
  sel = { from: 'tableau', col, idx, cards };
  const colEl = document.getElementById('t' + col);
  const els = colEl.querySelectorAll('.card');
  for (let i = idx; i < els.length; i++) els[i].classList.add('selected');
}

function onTabClick(col, idx) {
  const card = tableau[col][idx];
  if (!card.up) return;
  if (isCardLocked(col, idx)) {
    const lc = getLockForCard(col, idx);
    if (lc) toast(`🔒 ${lc.objective.desc} (${lc.objective.current}/${lc.objective.target})`, 2200);
    return;
  }
  if (jokerMode) { placeJokerOnCol(col); return; }
  if (sel) {
    const bottom = sel.cards[0];
    if (canTabDrop(bottom, col)) {
      pushUndo();
      const movingCards = sel.cards;
      removeSrc(sel);
      movingCards.forEach(c => tableau[col].push(c));
      addMove(); addScore(5);
      if (!bottom.joker && isRed(bottom.s) && tableau[col].length >= 2) {
        const under = tableau[col][tableau[col].length - 1 - movingCards.length];
        if (under && !under.joker && !isRed(under.s)) advanceObjective('red_to_black');
      }
      advanceObjective('moves_n');
      addHistory(`${bottom.joker ? '🃏' : RANKS[bottom.r] + SUITS[bottom.s]} → Column ${col + 1}`);
      showMotiv(); sel = null; renderAll(); checkWin(); saveGame();
    } else {
      const colEl = document.getElementById('t' + col);
      colEl.classList.add('shake');
      colEl.addEventListener('animationend', () => colEl.classList.remove('shake'), { once: true });
      clearSel(); doSelectTab(col, idx);
    }
    return;
  }
  doSelectTab(col, idx);
}

function onTabColClick(col) {
  if (sel) onTabColDrop(col);
  else if (jokerMode) placeJokerOnCol(col);
}

function onTabColDrop(col) {
  if (jokerMode) { placeJokerOnCol(col); return; }
  const src = drag || sel;
  if (!src) return;
  const bottom = src.cards[0];
  if (!canTabDrop(bottom, col)) return;
  pushUndo();
  const movingCards = src.cards;
  removeSrc(src);
  movingCards.forEach(c => tableau[col].push(c));
  addMove(); addScore(5);
  if (!bottom.joker && isRed(bottom.s) && tableau[col].length >= 2) {
    const under = tableau[col][tableau[col].length - 1 - movingCards.length];
    if (under && !under.joker && !isRed(under.s)) advanceObjective('red_to_black');
  }
  advanceObjective('moves_n');
  addHistory(`${bottom.joker ? '🃏' : RANKS[bottom.r] + SUITS[bottom.s]} → Column ${col + 1}`);
  showMotiv(); drag = null; sel = null;
  renderAll(); checkWin(); saveGame();
}

function onFoundationDrop(f) {
  if (jokerMode) { toast('Jokers cannot go to foundation'); return; }
  const src = drag || sel;
  if (!src || src.cards.length !== 1) return;
  const card = src.cards[0];
  if (card.joker) { toast('🃏 Jokers cannot go to foundation'); return; }
  if (!canFoundDrop(card, f)) return;
  pushUndo();
  removeSrc(src);
  foundations[f].push(card);
  addMove(); addScore(15);
  advanceObjective('foundation_n');
  advanceObjective('moves_n');
  addHistory(`${RANKS[card.r]}${SUITS[card.s]} → Foundation`);
  showMotiv(); drag = null; sel = null;
  renderAll(); checkWin(); saveGame();
}

function hint() {
  if (jokerMode) { toast('Cancel Joker first'); return; }
  clearSel();
  if (waste.length) {
    const card = waste[waste.length - 1];
    if (!card.joker) {
      const f = bestFoundation(card);
      if (f >= 0) { pulseHint(document.getElementById('waste-slot').querySelector('.wc0')); toast(`Hint: ${RANKS[card.r]}${SUITS[card.s]} → Foundation`); return; }
    }
  }
  for (let c = 0; c < 7; c++) {
    const p = tableau[c];
    if (!p.length) continue;
    const card = p[p.length - 1];
    if (!card.up || isCardLocked(c, p.length - 1) || card.joker) continue;
    const f = bestFoundation(card);
    if (f >= 0) {
      const els = document.getElementById('t' + c).querySelectorAll('.card');
      pulseHint(els[els.length - 1]); toast(`Hint: ${RANKS[card.r]}${SUITS[card.s]} → Foundation`); return;
    }
  }
  if (waste.length) {
    const card = waste[waste.length - 1];
    if (!card.joker) {
      for (let c = 0; c < 7; c++) {
        if (canTabDrop(card, c)) {
          pulseHint(document.getElementById('waste-slot').querySelector('.wc0'));
          toast(`Hint: ${RANKS[card.r]}${SUITS[card.s]} → Column ${c + 1}`); return;
        }
      }
    }
  }
  for (let from = 0; from < 7; from++) {
    const p = tableau[from];
    for (let idx = 0; idx < p.length; idx++) {
      if (!p[idx].up || isCardLocked(from, idx)) continue;
      const card = p[idx];
      for (let to = 0; to < 7; to++) {
        if (to === from) continue;
        if (canTabDrop(card, to)) {
          const els = document.getElementById('t' + from).querySelectorAll('.card');
          pulseHint(els[idx]); toast(`Hint: ${card.joker ? '🃏' : RANKS[card.r] + SUITS[card.s]} → Column ${to + 1}`); return;
        }
      }
    }
  }
  const firstLocked = lockedCards.find(lc => !lc.unlocked);
  if (firstLocked) { toast(`🔒 Unlock hint: ${firstLocked.objective.desc}`, 2500); return; }
  const availJoker = jokers.find(j => j.available && !j.used && !j.placed);
  if (availJoker) { toast('🃏 You have a Joker available — use it!', 2200); return; }
  toast('No obvious move — try drawing from stock');
}

function checkAutoComplete() {
  let allUp = true;
  for (let c = 0; c < 7; c++) {
    if (tableau[c].some(card => !card.up || isCardLocked(c, tableau[c].indexOf(card)))) { allUp = false; break; }
  }
  const hasJokersOnBoard = tableau.some(col => col.some(c => c.joker));
  const btn = document.getElementById('auto-complete-btn');
  if (allUp && stock.length === 0 && waste.length === 0 && !hasJokersOnBoard) {
    btn.classList.add('show');
  } else {
    btn.classList.remove('show');
  }
}

function autoComplete() {
  let moved = true;
  while (moved) {
    moved = false;
    for (let c = 0; c < 7; c++) {
      const p = tableau[c];
      if (!p.length) continue;
      const card = p[p.length - 1];
      if (card.joker || isCardLocked(c, p.length - 1)) continue;
      const f = bestFoundation(card);
      if (f >= 0) {
        tableau[c].splice(p.length - 1, 1); flipTop(c);
        foundations[f].push(card);
        addMove(); addScore(15); moved = true; break;
      }
    }
  }
  renderAll(); checkWin(); saveGame();
  toast('Auto-Complete Activated ⚡');
}

function checkWin() {
  if (!foundations.every(f => f.length === 13)) return;
  clearInterval(tid);
  addScore(500 + Math.max(0, 700 - secs));
  lifeStats.won++; lifeStats.streak = (lifeStats.streak || 0) + 1;
  if (!lifeStats.bestScore || score > lifeStats.bestScore) lifeStats.bestScore = score;
  if (!lifeStats.bestTime  || secs  < lifeStats.bestTime)  lifeStats.bestTime  = secs;
  saveLS(); localStorage.removeItem('sol_save');
  unlockAch('first_win');
  if (!usedUndo)       unlockAch('perfect_game');
  if (secs < 180)      unlockAch('speed_demon');
  if (lifeStats.won >= 5)           unlockAch('five_wins');
  if (lifeStats.bestScore >= 1000)  unlockAch('high_score');
  if (lifeStats.streak >= 3)        unlockAch('streak_3');
  const m = 0 | secs / 60, s = secs % 60;
  document.getElementById('ws-time').textContent  = `${m}:${s.toString().padStart(2, '0')}`;
  document.getElementById('ws-moves').textContent = moves;
  document.getElementById('ws-score').textContent = Math.max(0, score);
  const bt = lifeStats.bestTime;
  document.getElementById('win-life').innerHTML =
    `All-Time — <b>${lifeStats.played}</b> played · <b>${lifeStats.won}</b> won · Best: <b>${lifeStats.bestScore || '—'}</b> pts in <b>${bt ? `${0 | bt / 60}:${(bt % 60).toString().padStart(2, '00')}` : '—'}</b>`;
  setTimeout(() => {
    document.getElementById('win-overlay').classList.add('show');
    document.querySelectorAll('.card.face-up').forEach((el, i) =>
      setTimeout(() => el.classList.add('win-fly'), i * 22));
    launchConfetti(); launchSparkles();
  }, 300);
}

const CONF_COLS = ['#D4AF37', '#f0d060', '#5B1020', '#0B5D3B', '#FFFDF7', '#ff8a65', '#81c784'];

function launchConfetti() {
  for (let i = 0; i < 140; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      const sz = (Math.random() * 9 + 5) + 'px';
      el.style.cssText = `left:${Math.random() * 100}vw;width:${sz};height:${sz};background:${CONF_COLS[0 | Math.random() * CONF_COLS.length]};transform:rotate(${Math.random() * 360}deg);animation-duration:${(Math.random() * 2 + 1.3).toFixed(2)}s;animation-delay:${(Math.random() * .6).toFixed(2)}s;border-radius:${Math.random() > .5 ? '50%' : '2px'};`;
      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove());
    }, i * 15);
  }
}

function launchSparkles() {
  for (let i = 0; i < 30; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'sparkle-piece';
      el.textContent = '✨';
      el.style.cssText = `left:${Math.random() * 100}vw;top:${Math.random() * 50 + 20}vh;animation-delay:${(Math.random() * .4).toFixed(2)}s;`;
      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove());
    }, i * 80);
  }
}

function newGame() {
  clearInterval(tid);
  secs = 0; moves = 0; score = 0; sel = null; drag = null;
  undoStack = []; redoStack = []; moveHistory = [];
  usedUndo = false; jokerMode = false; activeJoker = null;
  document.getElementById('win-overlay').classList.remove('show');
  updUndoBtns(); updStats(); renderHistory();

  const deck = shuffle(mkDeck());
  tableau = [[], [], [], [], [], [], []];
  foundations = [[], [], [], []];
  waste = [];

  for (let c = 0; c < 7; c++)
    for (let r = 0; r <= c; r++) {
      const card = deck.pop();
      card.up = (r === c);
      tableau[c].push(card);
    }

  stock = deck.map(c => { c.up = false; return c; });

  jokers = [];
  initJokers();
  initLockedCards();

  lifeStats.played++; saveLS();
  renderAll(true); renderObjectivesPanel(); updJokerBtn();
  startTimer(); saveGame();
  localStorage.removeItem('sol_save');
  toast('May Fortune Favor You, Your Majesty', 2200);
}
