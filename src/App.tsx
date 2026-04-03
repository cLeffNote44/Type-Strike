// ── App — root component, manages game screen state ──

import { useState, useCallback, useEffect } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { HUDOverlay } from './components/hud/HUDOverlay';
import { MainMenu } from './components/screens/MainMenu';
import { GameOver } from './components/screens/GameOver';
import { PauseOverlay } from './components/screens/PauseOverlay';
import { CustomTextInput } from './components/screens/CustomTextInput';
import { HighScores } from './components/screens/HighScores';
import { Settings } from './components/screens/Settings';
import { useGameEngine } from './hooks/useGameEngine';
import { useGameState } from './hooks/useGameState';
import { useHighScores } from './hooks/useHighScores';
import { useSettings } from './hooks/useSettings';
import { GameScreen, GameMode } from './types/game';

export default function App() {
  const [screen, setScreen] = useState<GameScreen>(GameScreen.MainMenu);
  const [lastMode, setLastMode] = useState<GameMode>(GameMode.Classic);
  const [customWords, setCustomWords] = useState<string[]>([]);

  const {
    eventBus,
    attachCanvas,
    startGame,
    pauseGame,
    resumeGame,
    stopGame,
    usePowerUp,
    setMuted,
    setVolume,
  } = useGameEngine();

  const { hud, gameOver, resetGameOver } = useGameState(eventBus);
  const { addScore, getScoresForMode } = useHighScores();
  const { settings, updateSettings } = useSettings();

  // Apply settings to engine when they change
  useEffect(() => {
    setMuted(settings.muted);
    setVolume(settings.volume);
  }, [settings.muted, settings.volume, setMuted, setVolume]);

  // Handle game start
  const handleStart = useCallback((mode: GameMode, words?: string[]) => {
    setLastMode(mode);
    if (words) setCustomWords(words);
    setScreen(GameScreen.Playing);
    resetGameOver();
    setTimeout(() => startGame(mode, words), 50);
  }, [startGame, resetGameOver]);

  // Handle Custom Text mode — show input screen first
  const handleModeSelect = useCallback((mode: GameMode) => {
    if (mode === GameMode.Custom) {
      setScreen(GameScreen.CustomText);
    } else {
      handleStart(mode);
    }
  }, [handleStart]);

  // Handle custom text submit
  const handleCustomStart = useCallback((words: string[]) => {
    handleStart(GameMode.Custom, words);
  }, [handleStart]);

  // Handle pause/resume via ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (screen === GameScreen.Playing) {
          pauseGame();
          setScreen(GameScreen.Paused);
        } else if (screen === GameScreen.Paused) {
          resumeGame();
          setScreen(GameScreen.Playing);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen, pauseGame, resumeGame]);

  // Listen for game over — save high score
  useEffect(() => {
    if (gameOver && screen === GameScreen.Playing) {
      setScreen(GameScreen.GameOver);
      addScore({
        score: gameOver.score,
        wpm: gameOver.wpm,
        accuracy: Math.round(gameOver.accuracy * 10) / 10,
        maxCombo: gameOver.maxCombo,
        wave: gameOver.wave,
        mode: lastMode,
      });
    }
  }, [gameOver, screen, addScore, lastMode]);

  // Handle returning to menu
  const handleMainMenu = useCallback(() => {
    stopGame();
    resetGameOver();
    setScreen(GameScreen.MainMenu);
  }, [stopGame, resetGameOver]);

  // Handle restart
  const handleRestart = useCallback(() => {
    resetGameOver();
    setScreen(GameScreen.Playing);
    const words = lastMode === GameMode.Custom ? customWords : undefined;
    setTimeout(() => startGame(lastMode, words), 50);
  }, [startGame, lastMode, customWords, resetGameOver]);

  // Handle resume from pause
  const handleResume = useCallback(() => {
    resumeGame();
    setScreen(GameScreen.Playing);
  }, [resumeGame]);

  // Handle settings update with engine sync
  const handleSettingsUpdate = useCallback((partial: Partial<typeof settings>) => {
    updateSettings(partial);
  }, [updateSettings]);

  const isPlaying = screen === GameScreen.Playing || screen === GameScreen.Paused || screen === GameScreen.GameOver;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0a0a0f]">
      {/* Canvas is always mounted when playing */}
      {isPlaying && (
        <>
          <GameCanvas onCanvasReady={attachCanvas} />
          <HUDOverlay hud={hud} onUsePowerUp={usePowerUp} />
        </>
      )}

      {/* Screen overlays */}
      {screen === GameScreen.MainMenu && (
        <MainMenu
          onStart={handleModeSelect}
          onHighScores={() => setScreen(GameScreen.HighScores)}
          onSettings={() => setScreen(GameScreen.Settings)}
        />
      )}

      {screen === GameScreen.CustomText && (
        <CustomTextInput
          onStart={handleCustomStart}
          onBack={() => setScreen(GameScreen.MainMenu)}
        />
      )}

      {screen === GameScreen.HighScores && (
        <HighScores
          getScoresForMode={getScoresForMode}
          onBack={() => setScreen(GameScreen.MainMenu)}
        />
      )}

      {screen === GameScreen.Settings && (
        <Settings
          settings={settings}
          onUpdate={handleSettingsUpdate}
          onBack={() => setScreen(GameScreen.MainMenu)}
        />
      )}

      {screen === GameScreen.Paused && (
        <PauseOverlay onResume={handleResume} onMainMenu={handleMainMenu} />
      )}

      {screen === GameScreen.GameOver && gameOver && (
        <GameOver stats={gameOver} onRestart={handleRestart} onMainMenu={handleMainMenu} />
      )}
    </div>
  );
}
