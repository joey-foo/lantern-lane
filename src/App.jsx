import { useCallback, useEffect, useRef } from "react";
import { useMatch3 } from "./game/useMatch3.js";
import { useSound } from "./audio.js";
import { useTheme } from "./theme.js";
import Header from "./components/Header.jsx";
import Hud from "./components/Hud.jsx";
import Board from "./components/Board.jsx";
import Footer from "./components/Footer.jsx";
import Result from "./components/Result.jsx";

export default function App() {
  const { state, newGame, swap } = useMatch3();
  const { muted, toggle, sound } = useSound();
  const { theme, toggleTheme } = useTheme();

  const prevPhase = useRef(state.phase);
  const prevStatus = useRef(state.status);

  useEffect(() => {
    if (prevPhase.current === state.phase) return;
    prevPhase.current = state.phase;

    if (state.phase === "clearing") {
      sound.clear(state.combo);
      navigator.vibrate?.([8, 18, 8]);
    } else if (state.phase === "invalid") {
      sound.invalid();
    } else if (state.phase === "shuffling") {
      sound.shuffle();
    }
  }, [state.phase, state.combo, sound]);

  useEffect(() => {
    if (prevStatus.current === state.status) return;
    prevStatus.current = state.status;

    if (state.status === "won") {
      sound.win();
      navigator.vibrate?.([24, 40, 24, 40, 60]);
    } else if (state.status === "lost") {
      sound.lose();
      navigator.vibrate?.(80);
    }
  }, [state.status, sound]);

  const handleSwap = useCallback(
    (a, b) => {
      sound.swap();
      swap(a, b);
    },
    [sound, swap]
  );

  const handleRestart = useCallback(() => {
    sound.reset();
    newGame();
  }, [sound, newGame]);

  const handleToggleTheme = useCallback(() => {
    toggleTheme();
    sound.tick();
  }, [toggleTheme, sound]);

  return (
    <>
      <div className="atmosphere" aria-hidden="true">
        <div className="glow glow--coral" />
        <div className="glow glow--jade" />
        <div className="grain" />
        <div className="vignette" />
      </div>

      <div className="side-sign side-sign--left" aria-hidden="true">
        THREE TO LIGHT · THE STREET STAYS OPEN
      </div>
      <div className="side-sign side-sign--right" aria-hidden="true">
        LANTERN LANE · NIGHT MARKET · 20:00
      </div>

      <main className="shell">
        <Header theme={theme} onToggleTheme={handleToggleTheme} />

        <section className="stall" aria-label="Lantern Lane game table">
          <div className="stall-topline" aria-hidden="true">
            <span>STALL 08</span>
            <i />
            <span>OPEN ALL NIGHT</span>
          </div>

          <Hud
            score={state.score}
            target={state.target}
            movesLeft={state.movesLeft}
            onReset={handleRestart}
          />

          <Board
            board={state.board}
            phase={state.phase}
            status={state.status}
            gameSeq={state.gameSeq}
            clearingIdx={state.clearingIdx}
            freshIds={state.freshIds}
            lastGain={state.lastGain}
            onSwap={handleSwap}
          />

          <div className="status-line">
            <p className="status-message" role="status" aria-live="polite">
              {state.message}
            </p>
            <span className="chain-badge" data-visible={state.combo > 1}>
              CHAIN ×{state.combo}
            </span>
          </div>
        </section>

        <Footer best={state.best} muted={muted} onToggleSound={toggle} />

        <p className="play-hint">
          DRAG OR TAP <span>·</span> MATCH 3+ <span>·</span> CHAINS
          MULTIPLY <span>·</span> AUTO-SHUFFLE
        </p>
      </main>

      {state.status !== "playing" ? (
        <Result state={state} onRestart={handleRestart} />
      ) : null}
    </>
  );
}