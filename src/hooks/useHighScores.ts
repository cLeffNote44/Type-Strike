// ── useHighScores — localStorage-backed leaderboard ──

import { useState, useCallback } from 'react';
import { GameMode } from '../types/game';

export interface HighScoreEntry {
  score: number;
  wpm: number;
  accuracy: number;
  maxCombo: number;
  wave: number;
  date: string;
  mode: GameMode;
}

const STORAGE_KEY = 'typestrike_highscores';
const MAX_ENTRIES_PER_MODE = 10;

function loadScores(): HighScoreEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveScores(scores: HighScoreEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
}

export function useHighScores() {
  const [scores, setScores] = useState<HighScoreEntry[]>(loadScores);

  const addScore = useCallback((entry: Omit<HighScoreEntry, 'date'>) => {
    const newEntry: HighScoreEntry = {
      ...entry,
      date: new Date().toISOString(),
    };

    setScores(prev => {
      const modeScores = [...prev.filter(s => s.mode === entry.mode), newEntry]
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_ENTRIES_PER_MODE);

      const otherScores = prev.filter(s => s.mode !== entry.mode);
      const all = [...otherScores, ...modeScores];
      saveScores(all);
      return all;
    });

    return newEntry;
  }, []);

  const getScoresForMode = useCallback((mode: GameMode) => {
    return scores
      .filter(s => s.mode === mode)
      .sort((a, b) => b.score - a.score);
  }, [scores]);

  const clearScores = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setScores([]);
  }, []);

  return { scores, addScore, getScoresForMode, clearScores };
}
