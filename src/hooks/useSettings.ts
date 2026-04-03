// ── useSettings — localStorage-backed game settings ──

import { useState, useCallback } from 'react';

export interface GameSettings {
  volume: number;      // 0.0 - 1.0
  muted: boolean;
}

const STORAGE_KEY = 'typestrike_settings';

const DEFAULT_SETTINGS: GameSettings = {
  volume: 0.5,
  muted: false,
};

function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<GameSettings>(loadSettings);

  const updateSettings = useCallback((partial: Partial<GameSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { settings, updateSettings };
}
