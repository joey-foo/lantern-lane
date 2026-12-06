import { MoonIcon, SunIcon } from "./icons.jsx";

const BULBS = [
  [48, 38, 0],
  [140, 63, 0.5],
  [236, 75, 1.1],
  [334, 58, 0.25],
  [432, 40, 1.4],
  [530, 35, 0.8],
  [628, 55, 0.1],
  [724, 72, 1.7],
  [818, 62, 0.65],
  [884, 43, 1.25],
];

export default function Header({ theme, onToggleTheme }) {
  const nextTheme = theme === "light" ? "dark" : "light";

  return (
    <header className="masthead">
      <svg
        className="string-lights"
        viewBox="0 0 900 130"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M-30 18 Q 150 106 330 55 T 670 42 T 940 62"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
          opacity=".32"
        />
        {BULBS.map(([cx, cy, delay]) => (
          <circle
            key={`${cx}-${cy}`}
            className="bulb"
            cx={cx}
            cy={cy}
            r="3.4"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </svg>

      <div className="header-top">
        <p className="eyebrow">
          <span className="eyebrow-dot" />
          NIGHT MARKET <b>·</b> MATCH THREE
        </p>
        <button
          type="button"
          className="icon-button theme-toggle"
          aria-label={`Switch to ${nextTheme} mode`}
          title={`Switch to ${nextTheme} mode`}
          onClick={onToggleTheme}
        >
          {theme === "light" ? <MoonIcon /> : <SunIcon />}
        </button>
      </div>

      <div className="brand-row">
        <div className="brand-copy">
          <p className="night-tag">
            <span>NIGHT 01</span>
            <i />
            MARKET OPEN
          </p>
          <h1>
            <span className="title-main">LANTERN</span>
            <span className="title-line">LANE</span>
          </h1>
          <p className="sub">
            Thirty moves to string the night market into a river of light.
            <br />
            <span>Drag neighbouring tiles; three of a kind keeps the street glowing.</span>
          </p>
        </div>

        <div className="title-lantern" aria-hidden="true">
          <span className="lantern-cord" />
          <span className="lantern-cap lantern-cap--top" />
          <span className="lantern-body">
            <b>L</b>
          </span>
          <span className="lantern-cap lantern-cap--bottom" />
          <span className="lantern-tassel" />
        </div>
      </div>
    </header>
  );
}