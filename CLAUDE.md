# TypeStrike

## Overview
Asteroids-style typing game. Ship at center, words fly inward from all directions. Type to destroy. React UI + Canvas game engine.

## Tech Stack
- **Framework:** React 19 + Vite
- **Language:** TypeScript (strict)
- **Rendering:** HTML Canvas (60fps rAF loop)
- **Styling:** Tailwind CSS 4
- **Audio:** Web Audio API (synthesized SFX)
- **Package Manager:** npm

## Commands
```bash
npm run dev      # Start dev server (port 5173)
npm run build    # TypeScript check + production build
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## Architecture
- **`src/engine/`** — Pure TS game engine (zero React deps), owns the rAF loop
- **`src/components/`** — React UI layer (menus, HUD overlay)
- **`src/hooks/`** — Bridge between engine and React via EventBus
- **`src/data/`** — Word lists (~2000 words), wave definitions, constants
- **`src/types/`** — Core interfaces + typed EventBus

### Key Design Decisions
- Engine ↔ React communication via typed EventBus (pub/sub), not shared state
- HUD updates throttled to 10Hz to avoid thrashing React renders
- 500-particle object pool to avoid GC pressure at 60fps
- No StrictMode (prevents double rAF loops in development)
