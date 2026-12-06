# Lantern Lane

A small night-market match-three game. Thirty moves, six kinds of glowing stall tiles, cascading chains, and one street to light up.

Built with **React 19 + Vite 8 + plain CSS**. No game engine, backend, external images, or runtime data services.

## Live site

- GitHub Pages: **To be published** (owner decision)
- Source repository: **To be created** (owner decision)

No remote repository has been created and no deployment has been performed from this workspace.

## Development

```bash
npm install
npm run dev       # local dev server
npm run build     # production build in dist/
npm run preview   # preview the production build
npm test          # pure board-logic tests
```

## Deployment

GitHub Pages is the only deployment target.

1. Create or choose the GitHub repository (the owner decides the owner/name and public/private visibility).
2. Build and publish the production bundle:

```bash
npm run build
npx --yes gh-pages -d dist
```

Or run the convenience script, which performs the same two steps:

```bash
./deploy.sh
```

`vite.config.js` uses `base: "./"`, so the build also works from a GitHub Pages project subpath such as `https://<owner>.github.io/<repo>/`.

Before the first publish, the owner needs to provide:

- the GitHub repository owner and name;
- whether the repository should be public (required for GitHub Pages on a free account);
- confirmation that the generated `dist/` may be pushed to the `gh-pages` branch.

## Gameplay

- 8 × 8 board with six hand-drawn SVG tile types: lantern, candy skewer, boba, firework, moon, and folding fan.
- Drag a tile in any direction, tap two neighbouring tiles, or swipe on touch screens to swap.
- Match three or more in a row or column to clear them. Tiles fall in, new tiles drop from above, and cascades continue automatically.
- Every cascade increases the chain multiplier. A three-tile match is worth 120 points; four- and five-tile matches earn bonuses. A chain at ×2 doubles the whole clear; ×3 triples it, and so on.
- The level lasts **30 moves** and asks for **7,500 points**. Win by filling the goal before the moves run out; otherwise the stalls close.
- If the board has no possible match, it is detected after the current cascade and automatically reshuffled without spending a move.
- An invalid swap shakes the board lightly and does not consume a move.
- The best completed-run score is stored in `localStorage`.
- The light/dark theme follows the system on first visit, can be switched manually, and is remembered.
- Sound effects are synthesized with the Web Audio API (swap, clear, chain, shuffle, win, lose). Muting is remembered.

Keyboard support: use the arrow keys to move between tiles and `Enter` or `Space` to select a tile.

## Scoring

| Clear | Base points |
| --- | --- |
| 3 tiles | 120 |
| 4 tiles | 240 |
| 5 tiles | 380 |
| 6 tiles | 480 |

Each additional tile in a long run adds 40 points. The current cascade multiplier is applied to every clear in that cascade.

## Project structure

```text
src/
├── main.jsx
├── App.jsx                 # page layout, sound/theme wiring, status line
├── audio.js                # WebAudio synthesized effects
├── theme.js                # system theme + manual preference
├── styles.css              # all visual styling, themes and responsive rules
├── game/
│   ├── constants.js        # board size, tile set, level target, timing
│   ├── board.js            # pure board logic: generate, match, collapse, shuffle
│   ├── board.test.js       # pure logic tests (node:test)
│   └── useMatch3.js        # reducer state machine, cascade timeline, best score
└── components/
    ├── Header.jsx
    ├── Hud.jsx             # score / goal / moves / restart
    ├── Board.jsx           # absolute-positioned animated board + gestures
    ├── Tile.jsx
    ├── PieceIcon.jsx       # six inline SVG tile illustrations
    ├── Result.jsx          # win / lose dialog
    ├── Footer.jsx          # best score / sound
    └── icons.jsx
```

## Verification

- `npm test`: 8 board-logic tests pass.
- `npm run build`: Vite production build succeeds.
- Browser checks at 1280 × 900 and 375 × 812:
  - mouse drag and synthetic touch swipe both clear tiles;
  - invalid swaps keep the move count unchanged;
  - chains reach ×3 and multiply the score;
  - a dead board shows the reshuffle message and returns a playable board;
  - win and lose dialogs both render;
  - theme, mute state, and best score survive a reload;
  - no horizontal overflow at 375 px.
- Screenshots are in `docs/screenshots/`.

## Tech stack

- React 19
- Vite 8
- Plain CSS with custom properties and CSS transitions/animations
- Web Audio API
- `node:test` for pure game-logic tests