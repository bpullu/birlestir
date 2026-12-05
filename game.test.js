import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slideRow, move, canMove, addRandomTile, emptyGrid, hasWon, TARGET } from './game.js';

const slide = (row) => {
  const { row: out, gained } = slideRow(row);
  return { row: out, gained };
};

test('slideRow birleştirir ve sola kaydırır', () => {
  assert.deepEqual(slide([2, 2, 0, 0]), { row: [4, 0, 0, 0], gained: 4 });
  assert.deepEqual(slide([0, 2, 0, 2]), { row: [4, 0, 0, 0], gained: 4 });
  assert.deepEqual(slide([2, 2, 2, 2]), { row: [4, 4, 0, 0], gained: 8 });
  assert.deepEqual(slide([4, 2, 2, 0]), { row: [4, 4, 0, 0], gained: 4 });
  assert.deepEqual(slide([2, 4, 8, 16]), { row: [2, 4, 8, 16], gained: 0 });
});

test('slideRow hangi taşın nereye gittiğini bildirir', () => {
  assert.deepEqual(slideRow([0, 2, 2, 4]).sources, [[1, 2], [3]]);
  assert.deepEqual(slideRow([2, 0, 0, 0]).sources, [[0]]);
});

test('move taş hareketlerini doğru koordinatlarla verir', () => {
  const g = [
    [0, 0, 0, 0],
    [2, 0, 0, 2],
    [0, 0, 0, 0],
    [0, 0, 0, 4],
  ];
  const right = move(g, 'right').moves;
  assert.deepEqual(right, [
    { from: [1, 3], to: [1, 3], merged: true },
    { from: [1, 0], to: [1, 3], merged: true },
    { from: [3, 3], to: [3, 3], merged: false },
  ]);
  const up = move(g, 'up').moves;
  assert.deepEqual(up, [
    { from: [1, 0], to: [0, 0], merged: false },
    { from: [1, 3], to: [0, 3], merged: false },
    { from: [3, 3], to: [1, 3], merged: false },
  ]);
});

test('move tüm yönlerde çalışır', () => {
  const g = [
    [2, 0, 0, 2],
    [0, 0, 0, 0],
    [2, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  assert.deepEqual(move(g, 'left').grid[0], [4, 0, 0, 0]);
  assert.deepEqual(move(g, 'right').grid[0], [0, 0, 0, 4]);
  assert.equal(move(g, 'up').grid[0][0], 4);
  assert.equal(move(g, 'down').grid[3][0], 4);
});

test('hareket yoksa moved=false', () => {
  const g = [
    [2, 4, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  assert.equal(move(g, 'left').moved, false);
});

test('dolu ve birleşemeyen tahtada hamle yok', () => {
  const g = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2],
  ];
  assert.equal(canMove(g), false);
});

test('addRandomTile boş hücreye 2 veya 4 koyar', () => {
  const g = addRandomTile(emptyGrid());
  const values = g.flat().filter(Boolean);
  assert.equal(values.length, 1);
  assert.ok([2, 4].includes(values[0]));
});

test('hedef taşa ulaşınca kazanılır', () => {
  const g = emptyGrid();
  g[2][1] = TARGET / 2;
  assert.equal(hasWon(g), false);
  g[2][2] = TARGET / 2;
  const after = move(g, 'left').grid;
  assert.equal(after[2][0], TARGET);
  assert.equal(hasWon(after), true);
});
