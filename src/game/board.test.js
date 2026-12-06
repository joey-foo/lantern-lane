import test from "node:test";
import assert from "node:assert/strict";
import {
  collapseBoard,
  createBoard,
  findMatches,
  findPossibleMove,
  findRuns,
  hasPossibleMove,
  scoreRuns,
  shuffleBoard,
  swapAt,
} from "./board.js";

const TYPES = {
  A: "lantern",
  B: "tanghulu",
  C: "boba",
  D: "firework",
  E: "moon",
  F: "fan",
};

function boardFrom(rows) {
  return rows.flatMap((row, r) =>
    [...row].map((letter, c) => ({
      id: `${r}-${c}`,
      type: TYPES[letter],
    }))
  );
}

test("finds horizontal and vertical runs of three", () => {
  const horizontal = boardFrom(["AAA", "BCD", "EFD"]);
  const first = findMatches(horizontal, 3, 3);
  assert.equal(first.hasMatch, true);
  assert.deepEqual(first.indices, [0, 1, 2]);

  const vertical = boardFrom(["ABC", "ADC", "AEF"]);
  const second = findMatches(vertical, 3, 3);
  assert.deepEqual(second.indices, [0, 3, 6]);
});

test("deduplicates intersecting runs", () => {
  const board = boardFrom(["AAA", "ABC", "ABC"]);
  const { runs, indices } = findMatches(board, 3, 3);
  assert.equal(runs.length, 2);
  assert.deepEqual([...indices].sort((a, b) => a - b), [0, 1, 2, 3, 6]);
});

test("scores longer runs and applies chain multipliers", () => {
  assert.equal(scoreRuns([{ length: 3 }], 1).points, 120);
  assert.equal(scoreRuns([{ length: 3 }], 2).points, 240);
  assert.equal(scoreRuns([{ length: 4 }], 1).points, 240);
  assert.equal(scoreRuns([{ length: 5 }], 1).points, 380);
});

test("swapAt does not mutate the original board", () => {
  const board = boardFrom(["ABCD", "EFAB", "CDEF", "ABCD"]);
  const next = swapAt(board, 0, 1);
  assert.equal(board[0].type, TYPES.A);
  assert.equal(next[0].type, TYPES.B);
  assert.equal(next[1].type, TYPES.A);
});

test("collapse keeps survivors in order and refills from the top", () => {
  const board = boardFrom(["ABC", "DEF", "ABC", "DEF"]).map((tile, index) => {
    if (index === 1 || index === 4) return null;
    return tile;
  });

  const { board: next, freshIds } = collapseBoard(board, 4, 3);
  assert.equal(next.length, 12);
  assert.equal(next.filter(Boolean).length, 12);
  assert.equal(freshIds.length, 2);
  assert.equal(next[9].type, TYPES.D); // column 0 drops to the floor
  assert.equal(next[10].type, TYPES.E); // column 1 keeps E at the bottom
});

test("dead boards are detected", () => {
  const dead = boardFrom(["ABC", "BCA", "CAB"]);
  assert.equal(findRuns(dead, 3, 3).length, 0);
  assert.equal(findPossibleMove(dead, 3, 3), null);
  assert.equal(hasPossibleMove(dead, 3, 3), false);
});

test("new boards start without matches and always have a move", () => {
  for (let i = 0; i < 30; i += 1) {
    const board = createBoard();
    assert.equal(findRuns(board).length, 0);
    assert.equal(hasPossibleMove(board), true);
  }
});

test("shuffle clears matches and guarantees a legal move", () => {
  const board = boardFrom([
    "AAAAAA",
    "BCDBCD",
    "CDBCDB",
    "DBCDBC",
    "BCDBCD",
    "CDBCDB",
  ]);

  const shuffled = shuffleBoard(board, 6, 6);
  assert.equal(findRuns(shuffled, 6, 6).length, 0);
  assert.equal(hasPossibleMove(shuffled, 6, 6), true);
});