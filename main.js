import { SIZE, newGame, move, addRandomTile, canMove, cloneGrid } from './game.js';

const boardEl = document.getElementById('board');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const overlay = document.getElementById('overlay');
const overlayText = document.getElementById('overlay-text');

const BEST_KEY = 'birlestir-best';
let grid, score, best = Number(localStorage.getItem(BEST_KEY)) || 0;
let history = [];

function render() {
  boardEl.innerHTML = '';
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = grid[r][c];
      const cell = document.createElement('div');
      cell.className = 'cell';
      if (v) {
        cell.classList.add('tile');
        cell.dataset.level = Math.min(Math.log2(v), 12);
        cell.textContent = v;
        if (v >= 1024) cell.classList.add('small');
      }
      boardEl.appendChild(cell);
    }
  }
  scoreEl.textContent = score;
  bestEl.textContent = best;
}

function start() {
  grid = newGame();
  score = 0;
  history = [];
  overlay.hidden = true;
  render();
}

function step(direction) {
  if (!overlay.hidden) return;
  const res = move(grid, direction);
  if (!res.moved) return;
  history.push({ grid: cloneGrid(grid), score });
  if (history.length > 20) history.shift();
  grid = addRandomTile(res.grid);
  score += res.gained;
  if (score > best) {
    best = score;
    localStorage.setItem(BEST_KEY, best);
  }
  render();
  if (!canMove(grid)) {
    overlayText.textContent = `Hamle kalmadı — skor: ${score}`;
    overlay.hidden = false;
  }
}

function undo() {
  const prev = history.pop();
  if (!prev) return;
  grid = prev.grid;
  score = prev.score;
  overlay.hidden = true;
  render();
}

const KEYS = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  a: 'left', d: 'right', w: 'up', s: 'down',
};

document.addEventListener('keydown', (e) => {
  const dir = KEYS[e.key] || KEYS[e.key.toLowerCase?.()];
  if (dir) {
    e.preventDefault();
    step(dir);
  }
});

let touchStart = null;
boardEl.addEventListener('touchstart', (e) => {
  const t = e.touches[0];
  touchStart = { x: t.clientX, y: t.clientY };
}, { passive: true });
boardEl.addEventListener('touchend', (e) => {
  if (!touchStart) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStart.x;
  const dy = t.clientY - touchStart.y;
  touchStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
  step(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
});

document.getElementById('restart').addEventListener('click', start);
document.getElementById('overlay-restart').addEventListener('click', start);
document.getElementById('undo').addEventListener('click', undo);

if (matchMedia('(pointer: coarse)').matches) {
  document.getElementById('hint').textContent = 'Parmağınla kaydırarak taşları hareket ettir. Aynı sayılar birleşir.';
}

// iOS'ta tahtanın dışında parmakla sürüklerken sayfanın esneyip kaymasını engelle
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

start();
