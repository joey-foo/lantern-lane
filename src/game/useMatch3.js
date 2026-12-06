import { useCallback, useEffect, useReducer } from "react";
import {
  BEST_KEY,
  CLEAR_MS,
  COLS,
  FALL_MS,
  INVALID_MS,
  LEVEL,
  ROWS,
  SHUFFLE_MS,
  SWAP_MS,
  TILE_TYPES,
} from "./constants.js";
import {
  areAdjacent,
  collapseBoard,
  createBoard,
  findMatches,
  hasPossibleMove,
  makeTile,
  scoreRuns,
  shuffleBoard,
  swapAt,
} from "./board.js";

const IDLE_MESSAGE =
  "Drag or tap two neighbouring tiles. Three of a kind will light up.";

function loadBest() {
  try {
    const raw = Number(localStorage.getItem(BEST_KEY));
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  } catch {
    return 0;
  }
}

export function createInitialState(best = 0, gameSeq = 1) {
  return {
    board: createBoard(),
    phase: "idle", // idle | swapping | invalid | reverting | clearing | falling | shuffling
    status: "playing", // playing | won | lost
    movesLeft: LEVEL.moves,
    score: 0,
    target: LEVEL.target,
    combo: 0,
    maxCombo: 0,
    clearingIdx: [],
    freshIds: [],
    lastGain: null,
    gainSeq: 0,
    pendingSwap: null,
    best,
    isNewBest: false,
    message: IDLE_MESSAGE,
    gameSeq,
  };
}

function finish(state, status) {
  const isNewBest = state.score > state.best;
  const nextBest = isNewBest ? state.score : state.best;
  return {
    ...state,
    status,
    phase: "idle",
    combo: 0,
    best: nextBest,
    isNewBest,
    message:
      status === "won"
        ? `The market is glowing! ${state.score.toLocaleString(
            "en-US"
          )} points sealed in the lantern box.`
        : "Out of oil. The stalls close for tonight.",
  };
}

/** 一轮消除结束后做结算：胜负优先，其次检查死局，最后回到可操作状态。 */
function settle(state) {
  if (state.score >= state.target) return finish(state, "won");
  if (state.movesLeft <= 0) return finish(state, "lost");

  if (!hasPossibleMove(state.board)) {
    return {
      ...state,
      board: shuffleBoard(state.board, ROWS, COLS),
      phase: "shuffling",
      combo: 0,
      pendingSwap: null,
      clearingIdx: [],
      freshIds: [],
      message: "No matches left on the board. Shuffling the lanterns…",
    };
  }

  return {
    ...state,
    phase: "idle",
    combo: 0,
    pendingSwap: null,
    clearingIdx: [],
    freshIds: [],
    message: IDLE_MESSAGE,
  };
}

function resolveMatches(state) {
  const { runs, indices } = findMatches(state.board, ROWS, COLS);
  if (indices.length === 0) return settle(state);

  const combo = state.combo + 1;
  const { points } = scoreRuns(runs, combo);
  const gainSeq = state.gainSeq + 1;

  return {
    ...state,
    phase: "clearing",
    combo,
    maxCombo: Math.max(state.maxCombo, combo),
    score: state.score + points,
    clearingIdx: indices,
    pendingSwap: null,
    gainSeq,
    lastGain: { points, combo, count: indices.length, key: gainSeq },
    message:
      combo > 1
        ? `Chain ×${combo} · +${points.toLocaleString("en-US")}`
        : `Lit ${indices.length} tiles · +${points.toLocaleString("en-US")}`,
  };
}

function swapTiles(state, a, b) {
  if (state.phase !== "idle" || state.status !== "playing") return state;
  if (state.movesLeft <= 0) return state;
  if (!areAdjacent(a, b, ROWS, COLS)) return state;

  const board = swapAt(state.board, a, b);
  const { indices } = findMatches(board, ROWS, COLS);

  if (indices.length === 0) {
    return {
      ...state,
      board,
      phase: "invalid",
      combo: 0,
      pendingSwap: { a, b },
      message: "No spark there. Try another pair.",
    };
  }

  return {
    ...state,
    board,
    phase: "swapping",
    movesLeft: state.movesLeft - 1,
    combo: 0,
    pendingSwap: { a, b },
    lastGain: null,
    message: "Swapping tiles…",
  };
}

export function reducer(state, action) {
  switch (action.type) {
    case "NEW_GAME":
      return createInitialState(state.best, state.gameSeq + 1);

    case "SWAP":
      return swapTiles(state, action.a, action.b);

    case "BEGIN_CLEAR":
      if (state.status !== "playing") return state;
      if (state.phase !== "swapping" && state.phase !== "falling") return state;
      return resolveMatches(state);

    case "REVERT_SWAP": {
      if (state.phase !== "invalid" || !state.pendingSwap) return state;
      const { a, b } = state.pendingSwap;
      return {
        ...state,
        board: swapAt(state.board, a, b),
        phase: "reverting",
        pendingSwap: null,
      };
    }

    case "FINISH_REVERT":
      if (state.phase !== "reverting") return state;
      return {
        ...state,
        phase: "idle",
        combo: 0,
        message: "No spark there. Try another pair.",
      };

    case "CLEAR_AND_FALL": {
      if (state.phase !== "clearing") return state;
      const doomed = new Set(state.clearingIdx);
      const emptied = state.board.map((tile, index) =>
        doomed.has(index) ? null : tile
      );
      const { board, freshIds } = collapseBoard(emptied, ROWS, COLS);
      return {
        ...state,
        board,
        phase: "falling",
        clearingIdx: [],
        freshIds,
      };
    }

    case "FINISH_SHUFFLE":
      if (state.phase !== "shuffling") return state;
      return {
        ...state,
        phase: "idle",
        freshIds: [],
        message: "Lanterns reshuffled. Keep the market open.",
      };

    // Development-only fixture for exercising dead-board detection in a browser.
    case "DEBUG_DEAD_BOARD": {
      const board = Array.from({ length: ROWS * COLS }, (_, index) => {
        const row = Math.floor(index / COLS);
        const col = index % COLS;
        return makeTile(TILE_TYPES[(row + col) % 3]);
      });
      return settle({
        ...state,
        board,
        status: "playing",
        phase: "idle",
        pendingSwap: null,
        clearingIdx: [],
        freshIds: [],
        lastGain: null,
      });
    }

    default:
      return state;
  }
}

export function useMatch3() {
  const [state, dispatch] = useReducer(
    reducer,
    undefined,
    () => createInitialState(loadBest())
  );

  useEffect(() => {
    try {
      localStorage.setItem(BEST_KEY, String(state.best));
    } catch {
      /* 隐私模式忽略 */
    }
  }, [state.best]);

  useEffect(() => {
    let timer;
    switch (state.phase) {
      case "swapping":
        timer = setTimeout(() => dispatch({ type: "BEGIN_CLEAR" }), SWAP_MS);
        break;
      case "invalid":
        timer = setTimeout(() => dispatch({ type: "REVERT_SWAP" }), INVALID_MS);
        break;
      case "reverting":
        timer = setTimeout(() => dispatch({ type: "FINISH_REVERT" }), SWAP_MS);
        break;
      case "clearing":
        timer = setTimeout(() => dispatch({ type: "CLEAR_AND_FALL" }), CLEAR_MS);
        break;
      case "falling":
        timer = setTimeout(() => dispatch({ type: "BEGIN_CLEAR" }), FALL_MS);
        break;
      case "shuffling":
        timer = setTimeout(() => dispatch({ type: "FINISH_SHUFFLE" }), SHUFFLE_MS);
        break;
      default:
        break;
    }
    return () => clearTimeout(timer);
  }, [state.phase]);

  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    window.__lanternLaneDebug = {
      deadBoard: () => dispatch({ type: "DEBUG_DEAD_BOARD" }),
    };
    return () => {
      delete window.__lanternLaneDebug;
    };
  }, []);

  const newGame = useCallback(() => dispatch({ type: "NEW_GAME" }), []);
  const swap = useCallback(
    (a, b) => dispatch({ type: "SWAP", a, b }),
    []
  );

  return { state, newGame, swap };
}