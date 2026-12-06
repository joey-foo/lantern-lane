import { formatScore } from "../game/constants.js";
import { ResetIcon } from "./icons.jsx";

export default function Hud({ score, target, movesLeft, onReset }) {
  const progress = target > 0 ? Math.min(100, (score / target) * 100) : 0;

  return (
    <div className="hud">
      <div className="hud-score">
        <span className="hud-label">TONIGHT'S TAKE</span>
        <output className="score-number" aria-live="off">
          {formatScore(score)}
        </output>
      </div>

      <div className="hud-goal">
        <div className="goal-copy">
          <span className="hud-label">GOAL</span>
          <span className="goal-percent">{Math.round(progress)}%</span>
        </div>
        <div
          className="goal-track"
          role="progressbar"
          aria-label="Score goal progress"
          aria-valuemin="0"
          aria-valuemax={target}
          aria-valuenow={Math.min(score, target)}
        >
          <i style={{ width: `${progress}%` }} />
        </div>
        <span className="goal-total">{formatScore(target)} PTS</span>
      </div>

      <div className="hud-moves" data-low={movesLeft <= 6 ? "true" : "false"}>
        <strong>{movesLeft}</strong>
        <span>MOVES</span>
      </div>

      <button
        type="button"
        className="icon-button reset-button"
        aria-label="Restart round"
        title="Restart round"
        onClick={onReset}
      >
        <ResetIcon />
      </button>
    </div>
  );
}