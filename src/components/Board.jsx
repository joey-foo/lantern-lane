import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { COLS, ROWS, SWIPE_DISTANCE } from "../game/constants.js";
import { areAdjacent } from "../game/board.js";
import Tile from "./Tile.jsx";

const SLOT_COUNT = ROWS * COLS;
const SLOTS = Array.from({ length: SLOT_COUNT }, (_, index) => index);

export default function Board({
  board,
  phase,
  status,
  gameSeq,
  clearingIdx,
  freshIds,
  lastGain,
  onSwap,
}) {
  const [selected, setSelected] = useState(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const boardRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(0);

  const locked = status !== "playing" || phase !== "idle";
  const clearingSet = useMemo(() => new Set(clearingIdx), [clearingIdx]);
  const freshSet = useMemo(() => new Set(freshIds), [freshIds]);

  useEffect(() => {
    setSelected(null);
    setFocusIndex(0);
  }, [gameSeq]);

  useEffect(() => {
    if (locked) setSelected(null);
  }, [locked]);

  const handleTileClick = useCallback(
    (index) => {
      if (locked) return;

      if (selected === null) {
        setSelected(index);
        return;
      }
      if (selected === index) {
        setSelected(null);
        return;
      }
      if (areAdjacent(selected, index, ROWS, COLS)) {
        setSelected(null);
        onSwap(selected, index);
        return;
      }
      setSelected(index);
    },
    [locked, selected, onSwap]
  );

  const handlePointerDown = useCallback(
    (event) => {
      if (locked) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      dragRef.current = {
        index: Number(event.currentTarget.dataset.index),
        x: event.clientX,
        y: event.clientY,
      };
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        /* 老浏览器不支持指针捕获时仍可点击 */
      }
    },
    [locked]
  );

  const handlePointerUp = useCallback(
    (event) => {
      const drag = dragRef.current;
      dragRef.current = null;
      if (!drag || locked) return;

      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_DISTANCE) return;

      const index = drag.index;
      const row = Math.floor(index / COLS);
      const col = index % COLS;
      let target = null;

      if (Math.abs(dx) >= Math.abs(dy)) {
        if (dx > 0 && col < COLS - 1) target = index + 1;
        else if (dx < 0 && col > 0) target = index - 1;
      } else if (dy > 0 && row < ROWS - 1) {
        target = index + COLS;
      } else if (dy < 0 && row > 0) {
        target = index - COLS;
      }

      if (target !== null) {
        // 防止滑动结束后浏览器补发一次 click，造成二次选中。
        suppressClickRef.current = performance.now() + 220;
        setSelected(null);
        onSwap(index, target);
      }
    },
    [locked, onSwap]
  );

  const handlePointerCancel = useCallback(() => {
    dragRef.current = null;
  }, []);

  const handleClick = useCallback(
    (event) => {
      if (performance.now() < suppressClickRef.current) return;
      const index = Number(event.currentTarget.dataset.index);
      handleTileClick(index);
    },
    [handleTileClick]
  );

  const handleFocus = useCallback((event) => {
    const tile = event.target.closest?.(".tile");
    if (!tile) return;
    setFocusIndex(Number(tile.dataset.index));
  }, []);

  const handleKeyDown = useCallback(
    (event) => {
      const tile = event.target.closest?.(".tile");
      if (!tile) return;

      const current = Number(tile.dataset.index);
      const row = Math.floor(current / COLS);
      const col = current % COLS;
      let nextRow = row;
      let nextCol = col;

      if (event.key === "ArrowUp") nextRow -= 1;
      else if (event.key === "ArrowDown") nextRow += 1;
      else if (event.key === "ArrowLeft") nextCol -= 1;
      else if (event.key === "ArrowRight") nextCol += 1;
      else return;

      event.preventDefault();
      nextRow = Math.max(0, Math.min(ROWS - 1, nextRow));
      nextCol = Math.max(0, Math.min(COLS - 1, nextCol));
      if (nextRow === row && nextCol === col) return;

      const next = nextRow * COLS + nextCol;
      setFocusIndex(next);
      boardRef.current
        ?.querySelector(`[data-index="${next}"]`)
        ?.focus();
    },
    []
  );

  return (
    <div className="board-stage" data-phase={phase}>
      <div className="board-glow" aria-hidden="true" />
      <div
        ref={boardRef}
        className="board"
        role="group"
        aria-label="Lantern Lane match-three board. Use arrow keys to move and Enter to select a tile."
        aria-busy={locked}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        onContextMenu={(event) => event.preventDefault()}
      >
        <div className="slots" aria-hidden="true">
          {SLOTS.map((index) => (
            <span key={index} className="slot" />
          ))}
        </div>

        {board.map((tile, index) =>
          tile ? (
            <Tile
              key={tile.id}
              tile={tile}
              index={index}
              row={Math.floor(index / COLS)}
              col={index % COLS}
              selected={selected === index}
              clearing={clearingSet.has(index)}
              fresh={freshSet.has(tile.id)}
              focusable={focusIndex === index}
              locked={locked}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerCancel}
              onClick={handleClick}
            />
          ) : null
        )}
      </div>

      {lastGain ? (
        <div
          key={lastGain.key}
          className={`gain-pop${lastGain.combo > 1 ? " is-combo" : ""}`}
          aria-hidden="true"
        >
          <span>+{lastGain.points}</span>
          {lastGain.combo > 1 ? <small>CHAIN ×{lastGain.combo}</small> : null}
        </div>
      ) : null}
    </div>
  );
}