import { SIZE, TARGET, newGame, move, addRandomTile, canMove, cloneGrid, hasWon, maxTile } from './game.js';
import { settings, setSound, setHaptic, haptic, unlockAudio, mergeSound, winSound } from './feedback.js';

const boardEl = document.getElementById('board');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayText = document.getElementById('overlay-text');
const overlayContinue = document.getElementById('overlay-continue');
const overlayRestart = document.getElementById('overlay-restart');
document.getElementById('goal').textContent = TARGET;

const BEST_KEY = 'birlestir-best';
const SLIDE_MS = 110; // style.css'teki --slide ile aynı olmalı
let grid, score, best = Number(localStorage.getItem(BEST_KEY)) || 0;
let history = [];
let keepPlaying = false; // hedefe ulaşıldıktan sonra "Devam et" seçildi mi

function showOverlay(kind) {
  const won = kind === 'won';
  overlay.classList.toggle('won', won);
  overlayTitle.textContent = won ? 'Kazandın!' : 'Hamle kalmadı';
  overlayText.textContent = won
    ? `${TARGET} taşına ulaştın — skor: ${score}`
    : `Skor: ${score}`;
  overlayContinue.hidden = !won;
  overlayRestart.textContent = won ? 'Yeni oyun' : 'Tekrar oyna';
  overlay.hidden = false;
}

// Arka plandaki boş hücreler bir kez çizilir; taşlar üstteki katmanda hareket eder.
for (let i = 0; i < SIZE * SIZE; i++) {
  const cell = document.createElement('div');
  cell.className = 'cell';
  boardEl.appendChild(cell);
}
const layer = document.createElement('div');
layer.className = 'tiles';
boardEl.appendChild(layer);

const key = (r, c) => `${r},${c}`;
let tileEls = new Map(); // "r,c" -> taş elemanı
let pending = null; // kayma animasyonu bitince yapılacak son çizim

function place(el, r, c) {
  el.style.setProperty('--r', r);
  el.style.setProperty('--c', c);
}

function makeTile(v, r, c) {
  const el = document.createElement('div');
  el.className = 'tile';
  el.dataset.level = Math.min(Math.log2(v), 12);
  if (v >= 1024) el.classList.add('small');
  el.textContent = v;
  place(el, r, c);
  return el;
}

// Taşları tahtadaki duruma göre baştan çizer.
// merged: birleşip büyüyen hücreler, added: yeni gelen taşın hücresi.
function renderTiles({ merged = new Set(), added = null } = {}) {
  layer.innerHTML = '';
  tileEls = new Map();
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = grid[r][c];
      if (!v) continue;
      const el = makeTile(v, r, c);
      const k = key(r, c);
      if (merged.has(k)) el.classList.add('merged');
      if (k === added) el.classList.add('new');
      layer.appendChild(el);
      tileEls.set(k, el);
    }
  }
}

function renderScore() {
  scoreEl.textContent = score;
  bestEl.textContent = best;
}

function render() {
  finishAnimation(false);
  renderTiles();
  renderScore();
}

// Süren bir kayma varsa hemen bitirir (hızlı art arda hamlelerde takılmasın).
function finishAnimation(run = true) {
  if (!pending) return;
  clearTimeout(pending.timer);
  const fn = pending.fn;
  pending = null;
  if (run) fn();
}

function start() {
  grid = newGame();
  score = 0;
  history = [];
  keepPlaying = false;
  overlay.hidden = true;
  render();
}

function step(direction) {
  unlockAudio(); // iOS: ses ancak bir dokunma sırasında açılabilir
  if (!overlay.hidden) return;
  finishAnimation();
  const res = move(grid, direction);
  if (!res.moved) return;

  history.push({ grid: cloneGrid(grid), score });
  if (history.length > 20) history.shift();

  const after = addRandomTile(res.grid);
  let added = null;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (after[r][c] && !res.grid[r][c]) added = key(r, c);
    }
  }
  const merged = new Set(res.moves.filter((m) => m.merged).map((m) => key(...m.to)));
  const mergedLevel = Math.max(0, ...[...merged].map((k) => { const [r, c] = k.split(",").map(Number); return Math.log2(res.grid[r][c]); }));
  const justWon = !keepPlaying && !hasWon(grid) && hasWon(res.grid);

  // Titreşim hemen (iOS yalnızca dokunma anında izin veriyor); ses birleşme anında.
  if (justWon) haptic(2);
  else if (merged.size) haptic(1);

  // 1) Mevcut taşları yeni yerlerine kaydır
  for (const m of res.moves) {
    const el = tileEls.get(key(...m.from));
    if (!el) continue;
    if (m.merged) el.style.zIndex = 1;
    place(el, ...m.to);
  }

  grid = after;
  score += res.gained;
  if (score > best) {
    best = score;
    localStorage.setItem(BEST_KEY, best);
  }
  renderScore();

  // 2) Kayma bitince birleşen taşları göster ve yeni taşı ekle
  const fn = () => {
    renderTiles({ merged, added });
    if (mergedLevel) mergeSound(mergedLevel);
    if (!keepPlaying && hasWon(grid)) {
      winSound();
      showOverlay('won');
    } else if (!canMove(grid)) {
      showOverlay('over');
    }
  };
  pending = { fn, timer: setTimeout(() => finishAnimation(), SLIDE_MS) };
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

// --- Yan çevirince dönmesin ---
// iOS Safari ekran yönünü kilitlemeye izin vermez. Telefon yan çevrilince
// oyunu ters yöne çevirerek telefona göre dik tutarız.
// rotation: cihazın saat yönünün tersine kaç derece döndüğü (90 veya 270).
let rotation = 0;

// Ekranda görülen kaydırma yönü -> oyunun kendi (dik) yönü
const ROTATED_SWIPE = {
  90:  { left: 'up', up: 'right', right: 'down', down: 'left' },
  270: { right: 'up', down: 'right', left: 'down', up: 'left' },
};

const isPhone = matchMedia('(pointer: coarse)').matches;

function currentAngle() {
  const a = screen.orientation?.angle ?? window.orientation ?? 0;
  return ((a % 360) + 360) % 360;
}

function applyOrientation() {
  const a = currentAngle();
  const landscape = window.innerWidth > window.innerHeight;
  rotation = isPhone && landscape && (a === 90 || a === 270) ? a : 0;
  if (rotation) document.documentElement.dataset.rot = rotation;
  else delete document.documentElement.dataset.rot;
}

applyOrientation();
screen.orientation?.addEventListener('change', applyOrientation);
window.addEventListener('orientationchange', applyOrientation);
window.addEventListener('resize', applyOrientation);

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
  const seen = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  step(ROTATED_SWIPE[rotation]?.[seen] ?? seen);
});

// Dokunduktan sonra odak çerçevesi kalmasın ve klavye okları butona gitmesin
const onTap = (id, fn) => document.getElementById(id).addEventListener('click', (e) => {
  e.currentTarget.blur();
  fn();
});
onTap('restart', start);

// Ses ve titreşim düğmeleri
const soundBtn = document.getElementById('toggle-sound');
const hapticBtn = document.getElementById('toggle-haptic');
function renderToggles() {
  soundBtn.textContent = settings.sound ? '🔊' : '🔇';
  soundBtn.setAttribute('aria-pressed', settings.sound);
  soundBtn.title = settings.sound ? 'Sesi kapat' : 'Sesi aç';
  hapticBtn.classList.toggle('off', !settings.haptic);
  hapticBtn.setAttribute('aria-pressed', settings.haptic);
  hapticBtn.title = settings.haptic ? 'Titreşimi kapat' : 'Titreşimi aç';
}
onTap('toggle-sound', () => { setSound(!settings.sound); renderToggles(); });
onTap('toggle-haptic', () => {
  setHaptic(!settings.haptic);
  renderToggles();
  haptic(1); // açınca hemen hissettir
});
renderToggles();
onTap('overlay-restart', start);
onTap('overlay-continue', () => {
  keepPlaying = true;
  overlay.hidden = true;
  if (!canMove(grid)) showOverlay('over');
});
onTap('undo', undo);

if (matchMedia('(pointer: coarse)').matches) {
  document.getElementById('hint').textContent = 'Parmağınla kaydırarak taşları hareket ettir. Aynı sayılar birleşir.';
}

// iOS'ta tahtanın dışında parmakla sürüklerken sayfanın esneyip kaymasını engelle
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

start();
