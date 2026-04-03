# TypeStrike

An Asteroids-style typing game where words fly toward your ship from all directions. Type them to destroy them before they reach you. Build combos, earn power-ups, and improve your typing speed.

## Features

- **3 Game Modes** — Classic (15 waves), Survival (endless), Custom Text (paste your own)
- **Combo System** — Chain perfect words for up to 5x score multiplier
- **Power-Ups** — Slow-Mo, Shield, Chain Lightning, EMP (earned via combos)
- **Live Stats** — Real-time WPM, accuracy, and combo tracking
- **Visual Effects** — Particle explosions, screen shake, targeting laser, parallax star field
- **Synthesized Audio** — Space laser pews, explosions, combo chimes (Web Audio API, zero assets)
- **High Scores** — Per-mode leaderboards persisted to localStorage
- **Difficulty Progression** — Word length, speed, and density ramp across waves

## How to Play

- **Type letters** to target and destroy incoming words
- The **closest word** matching your keystroke is automatically targeted
- Once locked on, you must **complete the word** before targeting another
- **Mistyped letters** break your combo and speed up the word
- Words reaching the ship deal **damage** (3 HP total)
- **ESC** to pause

### Power-Ups (Earned at Combo Milestones)

| Combo | Power-Up | Effect |
|-------|----------|--------|
| 5 | Slow-Mo | All words slow to 30% speed for 5s |
| 10 | Shield | Absorbs the next collision |
| 15 | Chain Lightning | Removes matching letter from all words |
| 25 | EMP Bomb | Destroys all words on screen |

## Tech Stack

- **React 19** + **Vite** — UI shell and dev tooling
- **TypeScript** — Strict typing throughout
- **HTML Canvas** — 60fps game rendering (no game framework)
- **Tailwind CSS 4** — Menu and HUD styling
- **Web Audio API** — Procedurally synthesized sound effects

## Architecture

The game uses a clean separation between the **game engine** (pure TypeScript, zero React deps) and the **React UI layer**:

```
src/
  engine/           # Pure game engine — owns the rAF loop
    entities/       # Ship, WordEntity, Particle
    systems/        # WaveSystem, ScoringSystem, ParticleSystem, etc.
    rendering/      # Canvas draw routines (future)
    audio/          # AudioManager (Web Audio API synthesis)
    GameEngine.ts   # Main orchestrator
    InputHandler.ts # Keyboard targeting logic
  components/       # React UI
    screens/        # MainMenu, GameOver, Settings, etc.
    hud/            # Score, combo, HP overlay
  hooks/            # useGameEngine, useGameState, useHighScores, useSettings
  types/            # TypeScript interfaces + EventBus
  data/             # Word lists, wave definitions, constants
  utils/            # Math helpers
```

Communication between engine and React uses a typed **EventBus** (pub/sub). The engine emits HUD updates at 10Hz to avoid thrashing React renders while the canvas runs at display refresh rate.

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install & Run

```bash
git clone https://github.com/cLeffNote44/Type-Strike.git
cd Type-Strike
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | TypeScript check + production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## License

[MIT](LICENSE)
