// ── useGameEngine — creates and manages the game engine lifecycle ──

import { useRef, useCallback, useEffect } from 'react';
import { GameEngine } from '../engine/GameEngine';
import { EventBus } from '../types/events';
import { GameMode, PowerUpType } from '../types/game';

export function useGameEngine() {
  const eventBusRef = useRef<EventBus>(new EventBus());
  const engineRef = useRef<GameEngine | null>(null);

  // Lazy-initialize engine
  const getEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new GameEngine(eventBusRef.current);
    }
    return engineRef.current;
  }, []);

  const attachCanvas = useCallback((canvas: HTMLCanvasElement | null) => {
    if (canvas) {
      getEngine().attach(canvas);
    }
  }, [getEngine]);

  const startGame = useCallback((mode: GameMode, customWords?: string[]) => {
    getEngine().start(mode, customWords);
  }, [getEngine]);

  const pauseGame = useCallback(() => {
    getEngine().pause();
  }, [getEngine]);

  const resumeGame = useCallback(() => {
    getEngine().resume();
  }, [getEngine]);

  const stopGame = useCallback(() => {
    getEngine().stop();
  }, [getEngine]);

  const usePowerUp = useCallback((type: PowerUpType) => {
    getEngine().usePowerUp(type);
  }, [getEngine]);

  const setMuted = useCallback((muted: boolean) => {
    getEngine().setMuted(muted);
  }, [getEngine]);

  const setVolume = useCallback((volume: number) => {
    getEngine().setVolume(volume);
  }, [getEngine]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      engineRef.current?.resize();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
    };
  }, []);

  return {
    eventBus: eventBusRef.current,
    attachCanvas,
    startGame,
    pauseGame,
    resumeGame,
    stopGame,
    usePowerUp,
    setMuted,
    setVolume,
  };
}
