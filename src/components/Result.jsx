import { LEVEL, formatScore } from "../game/constants.js";

const CONFETTI_COLORS = [
  "#ff6a5e",
  "#ffd37a",
  "#5ce0bd",
  "#77b9ff",
  "#ff91bd",
  "#f7eedb",
];

export default function Result({ state, onRestart }) {
  const won = state.status === "won";
  const gap = Math.max(0, state.target - state.score);

  return (
    <div className="result-backdrop">
      <section
        className={`result-card${won ? " is-win" : " is-lose"}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
      >
        {won ? (
          <div className="confetti" aria-hidden="true">
            {Array.from({ length: 18 }, (_, index) => (
              <i
                key={index}
                style={{
                  "--x": `${(index * 37 + 11) % 100}%`,
                  "--delay": `${(index % 7) * 0.13}s`,
                  "--drift": `${(index % 2 === 0 ? 1 : -1) * (12 + index * 3)}px`,
                  "--c": CONFETTI_COLORS[index % CONFETTI_COLORS.length],
                }}
              />
            ))}
          </div>
        ) : null}

        <p className="result-eyebrow">{LEVEL.name}</p>
        <span className="result-stamp" aria-hidden="true">
          {won ? "LIT" : "CLOSED"}
        </span>

        <h2 id="result-title">{won ? "THE MARKET GLOWS" : "STALLS CLOSED"}</h2>
        <p className="result-copy">
          {won
            ? "Every lantern is burning. The whole street can see your stall now."
            : `You were ${formatScore(gap)} points short of lighting the street.`}
        </p>

        <div className="result-score">
          <span>FINAL TAKE</span>
          <strong>{formatScore(state.score)}</strong>
          <small>of {formatScore(state.target)} pts</small>
        </div>

        <div className="result-stats">
          <div>
            <span>BEST CHAIN</span>
            <strong>×{state.maxCombo}</strong>
          </div>
          <div>
            <span>MOVES LEFT</span>
            <strong>{state.movesLeft}</strong>
          </div>
          <div>
            <span>BEST RECORD</span>
            <strong>{state.best > 0 ? formatScore(state.best) : "—"}</strong>
          </div>
        </div>

        {state.isNewBest ? (
          <p className="new-record">NEW LIGHT RECORD</p>
        ) : null}

        <button
          type="button"
          className="result-button"
          autoFocus
          onClick={onRestart}
        >
          {won ? "PLAY ANOTHER NIGHT" : "LIGHT IT AGAIN"}
          <span aria-hidden="true">→</span>
        </button>
      </section>
    </div>
  );
}