import { useCallback, useEffect, useRef, useState } from "react";
import { THEME_KEY } from "./game/constants.js";

const THEME_COLORS = { dark: "#0c0710", light: "#f4e6cf" };

function readTheme() {
  if (typeof document === "undefined") return "dark";
  const attr = document.documentElement.dataset.theme;
  if (attr === "light" || attr === "dark") return attr;
  return window.matchMedia?.("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function hasSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "light" || saved === "dark";
  } catch {
    return false;
  }
}

export function useTheme() {
  const [theme, setTheme] = useState(readTheme);
  const chosenRef = useRef(hasSavedTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", THEME_COLORS[theme]);
    if (chosenRef.current) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        /* 隐私模式忽略 */
      }
    }
  }, [theme]);

  // 用户没有手动选过主题时，继续跟随系统变化。
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: light)");
    if (!media) return undefined;
    const onChange = (event) => {
      if (!chosenRef.current) setTheme(event.matches ? "light" : "dark");
    };
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    chosenRef.current = true;
    setTheme((current) => (current === "light" ? "dark" : "light"));
  }, []);

  return { theme, toggleTheme };
}