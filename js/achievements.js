'use strict';

const ACHIEVEMENTS = [
  { id: 'first_win',     icon: '🏆', name: 'First Victory',      check: () => lifeStats.won >= 1 },
  { id: 'perfect_game',  icon: '💎', name: 'Flawless Strategy',   check: () => false },
  { id: 'speed_demon',   icon: '⚡', name: 'Speed Demon',         check: () => false },
  { id: 'five_wins',     icon: '🎖', name: 'Noble Champion',      check: () => lifeStats.won >= 5 },
  { id: 'high_score',    icon: '⭐', name: 'Royal Fortune',       check: () => lifeStats.bestScore >= 1000 },
  { id: 'streak_3',      icon: '🔥', name: 'Winning Streak',      check: () => lifeStats.streak >= 3 },
  { id: 'joker_used',    icon: '🃏', name: 'Wild Royalty',        check: () => false },
  { id: 'all_unlocked',  icon: '🔓', name: 'Liberator',           check: () => false },
];

function unlockAch(id) {
  if (achievements[id]) return;
  achievements[id] = true;
  saveAch();
  const ach = ACHIEVEMENTS.find(a => a.id === id);
  if (ach) showAchPopup(ach);
}

function showAchPopup(ach) {
  const popup = document.getElementById('ach-popup');
  document.getElementById('ach-pop-name').textContent = ach.name;
  popup.classList.add('show');
  setTimeout(() => popup.classList.remove('show'), 3500);
}
