'use strict';

function snapshot() {
  return clone({ stock, waste, foundations, tableau, moves, score, moveHistory, jokers, lockedCards, objectivesDone });
}

function pushUndo() {
  undoStack.push(snapshot());
  if (undoStack.length > 60) undoStack.shift();
  redoStack = [];
  updUndoBtns();
}

function restore(s) {
  stock = s.stock; waste = s.waste; foundations = s.foundations; tableau = s.tableau;
  moves = s.moves; score = s.score; moveHistory = s.moveHistory || [];
  jokers = s.jokers || []; lockedCards = s.lockedCards || []; objectivesDone = s.objectivesDone || 0;
  updStats(); renderHistory(); renderAll(); updJokerBtn(); renderObjectivesPanel();
}

function undo() {
  if (!undoStack.length) return;
  redoStack.push(snapshot());
  restore(undoStack.pop());
  updUndoBtns();
  toast('Undo ↩');
  usedUndo = true;
}

function redo() {
  if (!redoStack.length) return;
  undoStack.push(snapshot());
  restore(redoStack.pop());
  updUndoBtns();
  toast('Redo ↪');
}

function updUndoBtns() {
  document.getElementById('btn-undo').disabled = !undoStack.length;
  document.getElementById('btn-redo').disabled = !redoStack.length;
}
