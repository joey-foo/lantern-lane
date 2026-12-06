import { memo } from "react";
import { TILE_META } from "../game/constants.js";
import PieceIcon from "./PieceIcon.jsx";

function Tile({
  tile,
  index,
  row,
  col,
  selected,
  clearing,
  fresh,
  focusable,
  locked,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onClick,
}) {
  const meta = TILE_META[tile.type];
  const classes = ["tile"];
  if (selected) classes.push("is-selected");
  if (clearing) classes.push("is-clearing");
  if (fresh) classes.push("is-fresh");
  if (locked) classes.push("is-locked");

  return (
    <button
      type="button"
      className={classes.join(" ")}
      data-index={index}
      data-type={tile.type}
      style={{
        "--row": row,
        "--col": col,
        "--tile-color": meta.color,
      }}
      tabIndex={focusable ? 0 : -1}
      aria-label={`Row ${row + 1}, column ${col + 1}, ${meta.name}${
        selected ? ", selected" : ""
      }`}
      aria-pressed={selected}
      aria-disabled={locked}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onClick={onClick}
      onDragStart={(event) => event.preventDefault()}
    >
      <span className="tile-face">
        <PieceIcon type={tile.type} />
      </span>
    </button>
  );
}

export default memo(Tile);