// Saf oyun mantığı: DOM'a bağlı değil, test edilebilir.

export const SIZE = 4;
export const TARGET = 1024; // Kazanma hedefi: ilk altın taş

export function emptyGrid(size = SIZE) {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

export function cloneGrid(grid) {
  return grid.map((row) => row.slice());
}

export function emptyCells(grid) {
  const cells = [];
  grid.forEach((row, r) => row.forEach((v, c) => { if (v === 0) cells.push([r, c]); }));
  return cells;
}

export function addRandomTile(grid, rand = Math.random) {
  const cells = emptyCells(grid);
  if (cells.length === 0) return grid;
  const [r, c] = cells[Math.floor(rand() * cells.length)];
  const next = cloneGrid(grid);
  next[r][c] = rand() < 0.9 ? 2 : 4;
  return next;
}

// Bir satırı sola doğru kaydırıp birleştirir.
// sources[i]: çıktıdaki i. hücreye gelen taşların orijinal satırdaki indeksleri.
export function slideRow(row) {
  const tiles = [];
  row.forEach((v, i) => { if (v !== 0) tiles.push({ v, i }); });
  const out = [];
  const sources = [];
  let gained = 0;
  for (let k = 0; k < tiles.length; k++) {
    const next = tiles[k + 1];
    if (next && tiles[k].v === next.v) {
      const merged = tiles[k].v * 2;
      out.push(merged);
      sources.push([tiles[k].i, next.i]);
      gained += merged;
      k++;
    } else {
      out.push(tiles[k].v);
      sources.push([tiles[k].i]);
    }
  }
  while (out.length < row.length) out.push(0);
  return { row: out, gained, sources };
}

// Yöne göre "satır" i'nin j. hücresinin tahtadaki [satır, sütun] koordinatı.
// Her yön, o yöne doğru kaydırmayı "sola kaydırma"ya indirger.
function coord(i, j, direction, n) {
  switch (direction) {
    case 'left': return [i, j];
    case 'right': return [i, n - 1 - j];
    case 'up': return [j, i];
    case 'down': return [n - 1 - j, i];
    default: throw new Error(`Bilinmeyen yön: ${direction}`);
  }
}

// direction: 'left' | 'right' | 'up' | 'down'
// moves: animasyon için her taşın nereden nereye gittiği ({ from, to, merged }).
export function move(grid, direction) {
  const n = grid.length;
  const next = emptyGrid(n);
  const moves = [];
  let gained = 0;
  let moved = false;

  for (let i = 0; i < n; i++) {
    const line = [];
    for (let j = 0; j < n; j++) {
      const [r, c] = coord(i, j, direction, n);
      line.push(grid[r][c]);
    }
    const res = slideRow(line);
    gained += res.gained;
    res.row.forEach((v, j) => {
      const [r, c] = coord(i, j, direction, n);
      next[r][c] = v;
    });
    res.sources.forEach((src, j) => {
      const to = coord(i, j, direction, n);
      for (const from of src) {
        const f = coord(i, from, direction, n);
        if (from !== j) moved = true;
        moves.push({ from: f, to, merged: src.length > 1 });
      }
    });
  }

  return { grid: next, gained, moved, moves };
}

export function maxTile(grid) {
  return Math.max(...grid.flat());
}

export function hasWon(grid, target = TARGET) {
  return maxTile(grid) >= target;
}

export function canMove(grid) {
  if (emptyCells(grid).length > 0) return true;
  return ['left', 'right', 'up', 'down'].some((d) => move(grid, d).moved);
}

export function newGame(rand = Math.random) {
  return addRandomTile(addRandomTile(emptyGrid(), rand), rand);
}
