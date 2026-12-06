import { LEVEL, formatScore } from "../game/constants.js";
import { SoundIcon } from "./icons.jsx";

export default function Footer({ best, muted, onToggleSound }) {
  return (
    <footer className="site-footer">
      <div className="best-card">
        <span>BEST · LIGHT RECORD</span>
        <strong>{best > 0 ? formatScore(best) : "—"}</strong>
      </div>

      <div className="footer-actions">
        <span className="rule-chip">
          {LEVEL.moves} MOVES · {formatScore(LEVEL.target)} PTS
        </span>
        <button
          type="button"
          className="icon-button sound-toggle"
          data-muted={muted ? "true" : "false"}
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          title={muted ? "Turn sound on" : "Turn sound off"}
          aria-pressed={!muted}
          onClick={onToggleSound}
        >
          <SoundIcon />
        </button>
      </div>
    </footer>
  );
}