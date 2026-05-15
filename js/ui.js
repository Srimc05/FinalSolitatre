'use strict';

const MOTIV_MSGS = [
  'A Noble Move', 'Excellent Strategy', 'The Crown Approves',
  'Fortune Favors You', 'Masterful Play', 'Brilliant Tactics',
  'Regal Decision', 'Splendid Choice'
];

function showMotiv() {
  const msg = MOTIV_MSGS[0 | Math.random() * MOTIV_MSGS.length];
  const banner = document.getElementById('motiv-banner');
  banner.textContent = msg;
  banner.classList.add('show');
  setTimeout(() => banner.classList.remove('show'), 1800);
}

function toast(msg, duration = 1800) {
  const c = document.getElementById('toast');
  const el = document.createElement('div');
  el.className = 'toast-msg';
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 300);
  }, duration);
}

function addHistory(desc) {
  moveHistory.push({ n: moves, desc });
  if (moveHistory.length > 100) moveHistory.shift();
  renderHistory();
}

function renderHistory() {
  const list = document.getElementById('history-list');
  list.innerHTML = '';
  [...moveHistory].reverse().forEach(h => {
    const div = document.createElement('div');
    div.className = 'hist-item';
    div.innerHTML = `<span class="hi-num">#${h.n}</span><span>${h.desc}</span>`;
    list.appendChild(div);
  });
}

function toggleHistory() {
  document.getElementById('history-sidebar').classList.toggle('open');
}

function updStats() {
  document.getElementById('el-moves').textContent = moves;
  document.getElementById('el-score').textContent = Math.max(0, score);
}

function addScore(n) { score = Math.max(0, score + n); updStats(); }
function addMove()  { moves++; updStats(); }

function startTimer() {
  clearInterval(tid);
  tid = setInterval(() => {
    secs++;
    const m = 0 | secs / 60, s = secs % 60;
    document.getElementById('el-time').textContent = `${m}:${s.toString().padStart(2, '0')}`;
    if (secs % 15 === 0) saveGame();
  }, 1000);
}

function pulseHint(el) {
  if (!el) return;
  el.classList.remove('hint-glow');
  void el.offsetWidth;
  el.classList.add('hint-glow');
  el.addEventListener('animationend', () => el.classList.remove('hint-glow'), { once: true });
}
