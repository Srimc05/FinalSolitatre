'use strict';

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const isRed = s => s === 1 || s === 2;
const clone = o => JSON.parse(JSON.stringify(o));
const rnd = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

let stock = [], waste = [], foundations = [[], [], [], []], tableau = [[], [], [], [], [], [], []];
let moves = 0, score = 0, secs = 0, tid = null, sel = null, drag = null;
let drawMode = 1;
let undoStack = [], redoStack = [];
let moveHistory = [];
let usedUndo = false;

let jokers = [];
let jokerMode = false;
let activeJoker = null;

let lockedCards = [];
let objectivesDone = 0;

let lifeStats = { played: 0, won: 0, bestScore: null, bestTime: null, streak: 0 };
let achievements = {};
let settings = { draw: 1, auto: false, sound: true };
