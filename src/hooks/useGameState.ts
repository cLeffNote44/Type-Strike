// ── useGameState — subscribes to engine events and provides React state ──

import { useState, useEffect } from 'react';
import { EventBus } from '../types/events';
import { PowerUpType, type HUDState, type GameStats } from '../types/game';

const DEFAULT_HUD: HUDState = {
  score: 0,
  combo: 0,
  multiplier: 1,
  hp: 3,
  maxHp: 3,
  wpm: 0,
  accuracy: 100,
  wave: 0,
  activeWord: null,
  powerUps: {
    [PowerUpType.SlowMo]: 0,
    [PowerUpType.Shield]: 0,
    [PowerUpType.ChainLightning]: 0,
    [PowerUpType.EMP]: 0,
  },
  activePowerUp: null,
};

export function useGameState(eventBus: EventBus) {
  const [hud, setHud] = useState<HUDState>(DEFAULT_HUD);
  const [gameOver, setGameOver] = useState<GameStats | null>(null);
  const [wave, setWave] = useState(0);
  const [waveCleared, setWaveCleared] = useState(false);

  useEffect(() => {
    const unsubs = [
      eventBus.on('hud:updated', (data) => {
        setHud(data);
      }),
      eventBus.on('game:over', (stats) => {
        setGameOver(stats);
      }),
      eventBus.on('wave:started', ({ wave }) => {
        setWave(wave);
        setWaveCleared(false);
      }),
      eventBus.on('wave:cleared', () => {
        setWaveCleared(true);
      }),
    ];

    return () => unsubs.forEach(unsub => unsub());
  }, [eventBus]);

  const resetGameOver = () => setGameOver(null);

  return { hud, gameOver, wave, waveCleared, resetGameOver };
}
