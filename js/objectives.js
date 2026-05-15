'use strict';

const OBJECTIVE_TEMPLATES = [
  { type: 'moves_n',      gen: () => { const n = rnd(3,7); return { type:'moves_n',      target:n, current:0, desc:`Make ${n} more moves` }; } },
  { type: 'foundation_n', gen: () => { const n = rnd(1,3); return { type:'foundation_n', target:n, current:0, desc:`Send ${n} card${n>1?'s':''} to foundation` }; } },
  { type: 'red_to_black', gen: () => { const n = rnd(1,3); return { type:'red_to_black', target:n, current:0, desc:`Place red on black ${n} time${n>1?'s':''}` }; } },
  { type: 'draw_stock_n', gen: () => { const n = rnd(2,5); return { type:'draw_stock_n', target:n, current:0, desc:`Draw from stock ${n} time${n>1?'s':''}` }; } },
];

function initLockedCards() {
  lockedCards = [];
  objectivesDone = 0;
  const candidates = [];
  for (let col = 0; col < 7; col++) {
    const p = tableau[col];
    for (let i = 0; i < p.length - 1; i++) {
      if (p[i].up) candidates.push({ col, idx: i });
    }
  }
  shuffle(candidates);
  const count = Math.min(candidates.length, rnd(1, 3));
  for (let i = 0; i < count; i++) {
    const { col, idx } = candidates[i];
    const tpl = OBJECTIVE_TEMPLATES[rnd(0, OBJECTIVE_TEMPLATES.length - 1)];
    const objective = tpl.gen();
    lockedCards.push({ col, idx, objective, unlocked: false });
    tableau[col][idx].locked = true;
  }
}

function isCardLocked(col, idx) {
  for (const lc of lockedCards) {
    if (lc.unlocked) continue;
    if (lc.col === col && lc.idx <= idx) return true;
  }
  return false;
}

function getLockForCard(col, idx) {
  return lockedCards.find(lc => !lc.unlocked && lc.col === col && lc.idx === idx);
}

function advanceObjective(type, amount = 1) {
  let anyCompleted = false;
  for (const lc of lockedCards) {
    if (lc.unlocked) continue;
    const obj = lc.objective;
    if (obj.type === type) {
      obj.current = Math.min(obj.target, obj.current + amount);
      if (obj.current >= obj.target) {
        unlockCard(lc);
        anyCompleted = true;
      }
    }
  }
  renderObjectivesPanel();
  if (anyCompleted) renderAll();
}

function unlockCard(lc) {
  if (lc.unlocked) return;
  lc.unlocked = true;
  if (tableau[lc.col] && tableau[lc.col][lc.idx]) {
    delete tableau[lc.col][lc.idx].locked;
  }
  objectivesDone++;
  addScore(50);
  toast(`🔓 Card Unlocked! +50 pts`, 2000);
  showMotiv();
  const remaining = lockedCards.filter(l => !l.unlocked).length;
  if (remaining === 0) unlockAch('all_unlocked');
  const colEl = document.getElementById('t' + lc.col);
  if (colEl) {
    colEl.classList.add('unlock-flash');
    colEl.addEventListener('animationend', () => colEl.classList.remove('unlock-flash'), { once: true });
  }
  renderObjectivesPanel();
}

function renderObjectivesPanel() {
  const panel = document.getElementById('objectives-panel');
  if (!panel) return;
  const active = lockedCards.filter(lc => !lc.unlocked);
  if (!active.length) { panel.classList.remove('show'); return; }
  panel.classList.add('show');
  const list = document.getElementById('objectives-list');
  list.innerHTML = '';
  active.forEach(lc => {
    const obj = lc.objective;
    const pct = Math.round((obj.current / obj.target) * 100);
    const div = document.createElement('div');
    div.className = 'obj-item';
    div.innerHTML = `
      <div class="obj-header">
        <span class="obj-lock">🔒</span>
        <span class="obj-desc">${obj.desc}</span>
        <span class="obj-prog">${obj.current}/${obj.target}</span>
      </div>
      <div class="obj-bar"><div class="obj-fill" style="width:${pct}%"></div></div>
    `;
    list.appendChild(div);
  });
}
