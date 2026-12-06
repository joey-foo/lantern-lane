export const ROWS = 8;
export const COLS = 8;
export const BOARD_SIZE = ROWS * COLS;

export const TILE_TYPES = [
  "lantern",
  "tanghulu",
  "boba",
  "firework",
  "moon",
  "fan",
];

export const TILE_META = {
  lantern: { name: "Lantern", color: "#ff6a5e" },
  tanghulu: { name: "Candy skewer", color: "#ff91bd" },
  boba: { name: "Boba", color: "#efb45f" },
  firework: { name: "Firework", color: "#77b9ff" },
  moon: { name: "Moon", color: "#ffe3a3" },
  fan: { name: "Folding fan", color: "#5ce0bd" },
};

export const LEVEL = {
  name: "NIGHT 01 · MARKET OPEN",
  moves: 30,
  target: 7500,
};

export const BEST_KEY = "lantern-lane-best";
export const MUTE_KEY = "lantern-lane-muted";
export const THEME_KEY = "lantern-lane-theme";

// 动画节奏集中在这里，逻辑层与视觉层共用一个时间轴
export const SWAP_MS = 200;
export const CLEAR_MS = 260;
export const FALL_MS = 340;
export const INVALID_MS = 240;
export const SHUFFLE_MS = 620;
export const SWIPE_DISTANCE = 18;

export const formatScore = (n) =>
  Math.max(0, Math.round(n)).toLocaleString("en-US");