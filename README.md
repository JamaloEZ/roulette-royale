# Roulette Royale — European Roulette

> **Play the live web version:** https://jamaloez.github.io/roulette-royale/

A classy retro casino experience: a fully playable **European (single-zero) roulette** game wrapped as both a web app and a native desktop application built with **Tauri v2**.

![stack](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)
![typescript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript)
![tailwind](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss)
![tauri](https://img.shields.io/badge/Tauri-v2-24C8DB?logo=tauri)

## Features

- **Authentic European wheel** — 37 pockets in official order, animated SVG wheel with a ball that spins counter-clockwise and drops into the winning pocket
- **Full betting layout** — straight numbers 0–36, Red/Black, Even/Odd, 1–18/19–36, dozens (1st/2nd/3rd 12) and column bets paying 2:1
- **Casino chips** — denominations $5 / $25 / $100 / $500, left-click to place, right-click to remove, plus UNDO / CLEAR / REPEAT BET
- **Round lifecycle** — stakes are collected when chips hit the felt, the number is drawn at SPIN time and settled only after the wheel animation completes
- **Session stats** — peak balance, total spins and hot numbers, plus a marquee of the last 10 results
- **Persistent progress** — balance, peak, spin history and mute state survive restarts via `localStorage` (with validation and corruption-safe fallbacks)
- **Bankruptcy flow** — GAME OVER modal with session best and one-click reset to $1,000
- **Synthesized sound** — every effect (chip clicks, ball rattling, win/lose jingles) is generated with the Web Audio API — zero audio files, with mute support
- **Retro casino aesthetic** — dark green felt with subtle noise texture, brushed-gold brass frames, vintage typography
- **Unit tests** — 21 Vitest specs covering wheel data, bet settlement, chip math and the game reducer

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 19, TypeScript, Tailwind CSS v4, Framer Motion |
| Game logic | Pure TypeScript reducer + utils (no React/DOM in the logic layer) |
| Desktop shell | Tauri v2 (Rust + WebView2 on Windows) |
| Audio | Web Audio API synthesis |
| Persistence | `localStorage` with schema validation |
| Testing | Vitest |

## Development notes

This project was built with an **AI-assisted (vibe coding) workflow**: the architecture, game logic, UI components, tests and the Tauri packaging were generated and iterated with an AI coding agent, then verified with automated builds, linters and unit tests. The layered design (`types → constants → utils → state → hooks → components`) keeps the betting/settlement logic pure and testable, independent of the rendering layer.

## Getting started

### Web version

```bash
npm install
npm run dev        # http://localhost:5173
```

### Desktop version (Tauri)

Requires [Rust](https://rustup.rs/) (`rustc` + `cargo`) installed.

```bash
npm install
npx tauri dev      # dev mode with hot reload
npx tauri build    # produces installers in src-tauri/target/release/bundle/
```

### Linux installation

Download the `.deb` or `.rpm` installer from the [latest Linux release](https://github.com/JamaloEZ/roulette-royale/releases/latest), then use the command for your distribution.

#### Ubuntu or Linux Mint (`.deb`)

```bash
cd ~/Downloads
curl -LO https://github.com/JamaloEZ/roulette-royale/releases/download/v1.0.0/Roulette.Royale_0.1.0_amd64.deb
sudo apt install ./Roulette.Royale_0.1.0_amd64.deb
```

You can also double-click the downloaded `.deb` file and install it with your system's software installer.

#### Fedora (`.rpm`)

```bash
cd ~/Downloads
curl -LO https://github.com/JamaloEZ/roulette-royale/releases/download/v1.0.0/Roulette.Royale-0.1.0-1.x86_64.rpm
sudo dnf install ./Roulette.Royale-0.1.0-1.x86_64.rpm
```

### Other scripts

```bash
npm test           # run unit tests (Vitest)
npm run build      # type-check + production web build
npm run lint       # oxlint
```

## Project structure

```
src/
├─ types/        # Domain types: numbers, bets, game state & actions
├─ constants/    # Wheel order, colors, payouts, theme palette
├─ utils/        # Pure logic: settlement, wheel math, sound engine, storage
├─ state/        # gameReducer — the single source of truth
├─ hooks/        # useRouletteGame, useSound, useWheelAnimation
└─ components/   # layout / wheel / table / controls / feedback
src-tauri/       # Tauri v2 shell (Rust) + generated app icons
scripts/         # Icon generator (pure Node.js, no deps)
```
