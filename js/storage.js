'use strict';

function loadLS() {
  try {
    const d = JSON.parse(localStorage.getItem('sol_stats') || '{}');
    if (d.played) lifeStats = d;
  } catch (e) {}
}

function saveLS() {
  try { localStorage.setItem('sol_stats', JSON.stringify(lifeStats)); } catch (e) {}
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('sol_settings') || '{}');
    settings = { ...settings, ...saved };
    drawMode = settings.draw;
  } catch (e) {}
}

function loadAch() {
  try { achievements = JSON.parse(localStorage.getItem('sol_ach') || '{}'); } catch (e) {}
}

function saveAch() {
  try { localStorage.setItem('sol_ach', JSON.stringify(achievements)); } catch (e) {}
}

function saveGame() {
  try {
    localStorage.setItem('sol_save', JSON.stringify({
      stock, waste, foundations, tableau, moves, score, secs,
      drawMode, moveHistory, jokers, lockedCards, objectivesDone
    }));
  } catch (e) {}
}

function loadSave() {
  try {
    const d = JSON.parse(localStorage.getItem('sol_save') || 'null');
    if (!d) return false;
    stock = d.stock; waste = d.waste; foundations = d.foundations; tableau = d.tableau;
    moves = d.moves; score = d.score; secs = d.secs;
    drawMode = d.drawMode || 1;
    moveHistory = d.moveHistory || [];
    jokers = d.jokers || [];
    lockedCards = d.lockedCards || [];
    objectivesDone = d.objectivesDone || 0;
    return true;
  } catch (e) { return false; }
}
