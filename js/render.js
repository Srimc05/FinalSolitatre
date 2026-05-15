'use strict';

function getOv() { return parseInt(getComputedStyle(document.documentElement).getPropertyValue('--ov')) || 26; }
function getCh() { return parseInt(getComputedStyle(document.documentElement).getPropertyValue('--ch')) || 118; }

function mkCardEl(card, z) {
  const d = document.createElement('div');

  if (card.joker) {
    d.className = 'card face-up joker-card';
    d.style.zIndex = z;
    d.innerHTML = `
      <div class="cc tl joker-label">🃏</div>
      <div class="joker-center">JOKER</div>
      <div class="cc br joker-label" style="transform:rotate(180deg)">🃏</div>
    `;
    return d;
  }

  d.className = 'card ' + (card.up ? 'face-up' : 'face-down');
  if (card.up) {
    d.classList.add(isRed(card.s) ? 'red' : 'black');
    const lbl = RANKS[card.r] + SUITS[card.s];
    d.innerHTML = `<div class="cc tl">${lbl}</div><div class="cs">${SUITS[card.s]}</div><div class="cc br">${lbl}</div>`;
  }
  d.style.zIndex = z;
  return d;
}

function mkLockedOverlay(lc) {
  const obj = lc.objective;
  const pct = Math.round((obj.current / obj.target) * 100);
  const div = document.createElement('div');
  div.className = 'locked-overlay';
  div.innerHTML = `
    <div class="lock-icon">🔒</div>
    <div class="lock-desc">${obj.desc}</div>
    <div class="lock-progress">
      <div class="lock-bar"><div class="lock-fill" style="width:${pct}%"></div></div>
      <span>${obj.current}/${obj.target}</span>
    </div>
  `;
  return div;
}

function addDZ(el, fn) {
  el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('drop-ok'); });
  el.addEventListener('dragleave', () => el.classList.remove('drop-ok'));
  el.addEventListener('drop', e => { e.preventDefault(); el.classList.remove('drop-ok'); fn(); });
}

function renderAll(deal = false) {
  renderStock(); renderWaste(); renderFoundations(); renderTableau(deal);
  checkAutoComplete();
}

function renderStock() {
  const slot = document.getElementById('stock-slot');
  slot.innerHTML = '';
  const d = document.createElement('div');
  d.className = 'card face-down can-move';
  d.style.position = 'absolute';
  if (!stock.length) {
    d.innerHTML = '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:rgba(212,175,55,0.3);font-size:22px">↺</div>';
  } else if (stock.length > 2) {
    d.style.boxShadow = '3px 3px 0 rgba(212,175,55,0.08), 6px 6px 0 rgba(212,175,55,0.04)';
  }
  d.onclick = drawStock;
  slot.appendChild(d);
}

function renderWaste() {
  const slot = document.getElementById('waste-slot');
  slot.innerHTML = '';
  if (!waste.length) return;
  const show = drawMode === 3 ? Math.min(3, waste.length) : 1;
  for (let i = show - 1; i >= 0; i--) {
    const card = waste[waste.length - 1 - i];
    const d = mkCardEl(card, 10 - i);
    d.style.position = 'absolute';
    d.classList.add('wc' + i);
    if (i === 0) {
      d.classList.add('can-move');
      d.onclick = () => {
        if (card.joker) { onJokerWasteClick(card); return; }
        onWasteClick(card);
      };
      if (!card.joker) makeDraggable(d, 'waste', null, waste.length - 1, [card]);
    }
    slot.appendChild(d);
  }
}

function renderFoundations() {
  for (let f = 0; f < 4; f++) {
    const slot = document.getElementById('f' + f);
    slot.innerHTML = '';
    const pile = foundations[f];
    if (!pile.length) {
      slot.innerHTML = `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:rgba(212,175,55,0.15);font-size:22px">${SUITS[f]}</div>`;
    } else {
      const card = pile[pile.length - 1];
      const d = mkCardEl(card, 5);
      d.style.position = 'absolute';
      slot.appendChild(d);
    }
    slot.onclick = e => { if (!e.target.classList.contains('card')) onFoundationDrop(f); };
    addDZ(slot, () => onFoundationDrop(f));
  }
}

function renderTableau(deal = false) {
  const ov = getOv();
  const ch = getCh();
  for (let col = 0; col < 7; col++) {
    const colEl = document.getElementById('t' + col);
    colEl.innerHTML = '';
    const pile = tableau[col];
    colEl.style.height = (pile.length === 0 ? ch : (pile.length - 1) * ov + ch) + 'px';

    colEl.classList.toggle('joker-drop-target', jokerMode);

    pile.forEach((card, i) => {
      const d = mkCardEl(card, 10 + i);
      d.style.top = (i * ov) + 'px';

      if (deal) {
        d.style.opacity = '0';
        setTimeout(() => { d.classList.add('dealing'); d.style.opacity = ''; }, (col * 7 + i) * 38);
      }

      const locked = isCardLocked(col, i);
      const lockData = getLockForCard(col, i);

      if (card.up && !locked) {
        d.classList.add('can-move');
        if (card.joker) {
          d.classList.add('joker-movable');
          d.onclick = () => onJokerTabClick(col, i);
          makeDraggable(d, 'tableau', col, i, pile.slice(i));
        } else {
          d.onclick = () => onTabClick(col, i);
          makeDraggable(d, 'tableau', col, i, pile.slice(i));
        }
      }

      if (locked && lockData) {
        d.classList.add('card-locked');
        d.appendChild(mkLockedOverlay(lockData));
      }

      colEl.appendChild(d);
    });

    if (jokerMode) {
      colEl.onclick = () => { if (jokerMode) placeJokerOnCol(col); };
    } else {
      colEl.onclick = e => { if (!e.target.classList.contains('card')) onTabColClick(col); };
    }
    addDZ(colEl, () => jokerMode ? placeJokerOnCol(col) : onTabColDrop(col));
  }
}
