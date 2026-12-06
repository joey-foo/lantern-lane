import { BOARD_SIZE, COLS, ROWS, TILE_TYPES } from "./constants.js";

/** 纯游戏逻辑：不依赖 React，可在 Node 里直接测试。 */

let tileSeq = 0;

export function makeTile(type) {
  tileSeq += 1;
  return { id: `tile-${tileSeq}`, type };
}

const randomType = () =>
  TILE_TYPES[Math.floor(Math.random() * TILE_TYPES.length)];

export const rowOf = (index, cols = COLS) => Math.floor(index / cols);
export const colOf = (index, cols = COLS) => index % cols;

export function areAdjacent(a, b, rows = ROWS, cols = COLS) {
  if (a === b || a < 0 || b < 0 || a >= rows * cols || b >= rows * cols) {
    return false;
  }
  const dr = Math.abs(rowOf(a, cols) - rowOf(b, cols));
  const dc = Math.abs(colOf(a, cols) - colOf(b, cols));
  return dr + dc === 1;
}

export function swapAt(board, a, b) {
  const next = board.slice();
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

/** 返回所有横向 / 纵向三连以上，保留每条灯串的长度用于计分。 */
export function findRuns(board, rows = ROWS, cols = COLS) {
  const runs = [];

  for (let r = 0; r < rows; r += 1) {
    let c = 0;
    while (c < cols) {
      const tile = board[r * cols + c];
      if (!tile) {
        c += 1;
        continue;
      }
      let end = c + 1;
      while (end < cols && board[r * cols + end]?.type === tile.type) {
        end += 1;
      }
      if (end - c >= 3) {
        const indices = [];
        for (let k = c; k < end; k += 1) indices.push(r * cols + k);
        runs.push({ indices, length: indices.length, orientation: "row" });
      }
      c = end;
    }
  }

  for (let c = 0; c < cols; c += 1) {
    let r = 0;
    while (r < rows) {
      const tile = board[r * cols + c];
      if (!tile) {
        r += 1;
        continue;
      }
      let end = r + 1;
      while (end < rows && board[end * cols + c]?.type === tile.type) {
        end += 1;
      }
      if (end - r >= 3) {
        const indices = [];
        for (let k = r; k < end; k += 1) indices.push(k * cols + c);
        runs.push({ indices, length: indices.length, orientation: "col" });
      }
      r = end;
    }
  }

  return runs;
}

export function findMatches(board, rows = ROWS, cols = COLS) {
  const runs = findRuns(board, rows, cols);
  const indices = [...new Set(runs.flatMap((run) => run.indices))];
  return { runs, indices, hasMatch: runs.length > 0 };
}

/**
 * 找出一对能形成消除的相邻灯牌。
 * 返回 null 表示当前棋盘已经没有可消对局。
 */
export function findPossibleMove(board, rows = ROWS, cols = COLS) {
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const index = r * cols + c;
      if (!board[index]) continue;

      if (c + 1 < cols && board[index + 1]) {
        const swapped = swapAt(board, index, index + 1);
        if (findRuns(swapped, rows, cols).length > 0) {
          return { a: index, b: index + 1 };
        }
      }

      if (r + 1 < rows && board[index + cols]) {
        const swapped = swapAt(board, index, index + cols);
        if (findRuns(swapped, rows, cols).length > 0) {
          return { a: index, b: index + cols };
        }
      }
    }
  }
  return null;
}

export function hasPossibleMove(board, rows = ROWS, cols = COLS) {
  return Boolean(findPossibleMove(board, rows, cols));
}

/** 生成本局棋盘：保证开局无三连，且至少存在一步可消。 */
export function createBoard(rows = ROWS, cols = COLS) {
  for (let attempt = 0; attempt < 300; attempt += 1) {
    const board = Array(rows * cols).fill(null);

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const index = r * cols + c;
        const banned = new Set();

        if (c >= 2) {
          const a = board[index - 1];
          const b = board[index - 2];
          if (a && b && a.type === b.type) banned.add(a.type);
        }
        if (r >= 2) {
          const a = board[index - cols];
          const b = board[index - cols * 2];
          if (a && b && a.type === b.type) banned.add(a.type);
        }

        const choices = TILE_TYPES.filter((type) => !banned.has(type));
        board[index] = makeTile(
          choices[Math.floor(Math.random() * choices.length)]
        );
      }
    }

    if (findRuns(board, rows, cols).length === 0 && hasPossibleMove(board, rows, cols)) {
      return board;
    }
  }

  // 理论上到不了这里；兜底仍然返回一个完整棋盘，后续死局检测会自动重排。
  return Array.from({ length: rows * cols }, () => makeTile(randomType()));
}

/** 消除后下落并补齐。新生成的灯牌会标记出来，用于入场动画。 */
export function collapseBoard(board, rows = ROWS, cols = COLS) {
  const next = Array(rows * cols).fill(null);
  const freshIds = [];

  for (let c = 0; c < cols; c += 1) {
    const survivors = [];
    for (let r = rows - 1; r >= 0; r -= 1) {
      const tile = board[r * cols + c];
      if (tile) survivors.push(tile);
    }

    let writeRow = rows - 1;
    for (const tile of survivors) {
      next[writeRow * cols + c] = tile;
      writeRow -= 1;
    }

    while (writeRow >= 0) {
      const tile = makeTile(randomType());
      next[writeRow * cols + c] = tile;
      freshIds.push(tile.id);
      writeRow -= 1;
    }
  }

  return { board: next, freshIds };
}

export function clearPositions(board, positions) {
  const doomed = new Set(positions);
  return board.map((tile, index) => (doomed.has(index) ? null : tile));
}

function shuffleArray(items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * 死局重排：保留现有灯牌，重新落位。
 * 尽量保证没有立刻三连，同时一定存在下一步可消。
 */
export function shuffleBoard(board, rows = ROWS, cols = COLS) {
  const tiles = board.filter(Boolean);

  for (let attempt = 0; attempt < 240; attempt += 1) {
    const shuffled = shuffleArray(tiles);
    const next = Array(rows * cols).fill(null);
    shuffled.forEach((tile, index) => {
      next[index] = tile;
    });

    if (findRuns(next, rows, cols).length === 0 && hasPossibleMove(next, rows, cols)) {
      return next;
    }
  }

  // 极低概率下换一批灯牌，避免玩家卡死。
  return createBoard(rows, cols);
}

/**
 * 计分：每盏基础 40 分；四连额外 80，五连及以上额外 180。
 * 连锁倍率从 1 开始，每次连续下落消除加 1。
 */
export function scoreRuns(runs, combo = 1) {
  let base = 0;
  for (const run of runs) {
    const n = run.length;
    base += n * 40;
    if (n === 4) base += 80;
    else if (n >= 5) base += 180 + (n - 5) * 60;
  }
  return { base, points: base * combo };
}

export function boardSize(board) {
  return board.length;
}

export { BOARD_SIZE };