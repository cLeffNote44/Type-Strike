# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-04-03

### Added

- Core game engine with 60fps `requestAnimationFrame` loop
- Ship entity with rotation toward targeted words
- Word entities spawning from 360 degrees around the ship
- Keyboard-driven targeting and letter-by-letter word destruction
- Collision detection between words and ship
- 3 game modes: Classic (15 waves), Survival (endless), Custom Text
- Combo system with score multiplier (1x-5x)
- Live WPM and accuracy tracking
- Health system (3 HP)
- 4 power-ups earned via combo milestones: Slow-Mo, Shield, Chain Lightning, EMP
- Wave system with progressive difficulty scaling
- Boss words (10+ letters, high damage, bonus score)
- Particle system with 500-particle object pool
- Letter shatter particles on keystroke
- Screen effects: shake, flash, combo glow, danger vignette
- Targeting laser beam (animated dashed line)
- 3-layer parallax star field background
- Wave transition banners with fade animation
- Synthesized audio via Web Audio API (10 distinct SFX)
  - Space laser "pew" on keystroke (pitch rises through word)
  - Filtered explosion on word destruction
  - Mistype buzzer, damage impact, combo chimes
  - Power-up activation/earned sounds
  - Proximity warning, wave cleared fanfare, game over doom tone
- HUD overlay: score, combo meter, HP dots, WPM, accuracy, power-up bar
- Main menu with mode selection
- Pause overlay (ESC to toggle)
- Game Over screen with detailed stats
- Custom Text input screen with word parsing
- High Scores leaderboard (localStorage, per-mode, top 10)
- Settings screen (volume slider, mute toggle, controls/scoring info)
- ~2000 built-in English words across 4 difficulty tiers
- Color-coded word tiers: green (easy), yellow (medium), red (hard), purple (boss)
