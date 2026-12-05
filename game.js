// Saf oyun mantığı: DOM'a bağlı değil, test edilebilir.

export const SIZE = 4;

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
export function slideRow(row) {
  const tiles = row.filter((v) => v !== 0);
  const out = [];
  let gained = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] === tiles[i + 1]) {
      const merged = tiles[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(tiles[i]);
    }
  }
  while (out.length < row.length) out.push(0);
  return { row: out, gained };
}

function transpose(grid) {
  return grid[0].map((_, c) => grid.map((row) => row[c]));
}

function reverseRows(grid) {
  return grid.map((row) => row.slice().reverse());
}

// direction: 'left' | 'right' | 'up' | 'down'
export function move(grid, direction) {
  let g = cloneGrid(grid);
  if (direction === 'up' || direction === 'down') g = transpose(g);
  if (direction === 'right' || direction === 'down') g = reverseRows(g);

  let gained = 0;
  g = g.map((row) => {
    const res = slideRow(row);
    gained += res.gained;
    return res.row;
  });

  if (direction === 'right' || direction === 'down') g = reverseRows(g);
  if (direction === 'up' || direction === 'down') g = transpose(g);

  const moved = g.some((row, r) => row.some((v, c) => v !== grid[r][c]));
  return { grid: g, gained, moved };
}

export function canMove(grid) {
  if (emptyCells(grid).length > 0) return true;
  return ['left', 'right', 'up', 'down'].some((d) => move(grid, d).moved);
}

export function newGame(rand = Math.random) {
  return addRandomTile(addRandomTile(emptyGrid(), rand), rand);
}
