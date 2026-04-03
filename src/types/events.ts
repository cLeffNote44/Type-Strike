// ── Typed EventBus for engine ↔ React communication ──

import type { GameStats, HUDState, PowerUpType } from './game';

export interface GameEventMap {
  // Engine → React (HUD updates, throttled at 10Hz)
  'hud:updated': HUDState;
  'game:over': GameStats;
  'damage:taken': { hp: number; maxHp: number };
  'wave:started': { wave: number };
  'wave:cleared': { wave: number };
  'powerup:earned': { type: PowerUpType };
  'powerup:activated': { type: PowerUpType };
  'powerup:expired': { type: PowerUpType };
  'combo:milestone': { combo: number; multiplier: number };

  // Engine internal events (for systems to communicate)
  'letter:destroyed': { letter: string; x: number; y: number; tier: string };
  'word:destroyed': { word: string; x: number; y: number; tier: string; isBoss: boolean };
  'word:collision': { word: string; lettersRemaining: number };
  'mistype': { key: string };

  // React → Engine (commands)
  'engine:start': { mode: string; customWords?: string[] };
  'engine:pause': void;
  'engine:resume': void;
  'engine:stop': void;
  'powerup:use': { type: PowerUpType };
}

type EventHandler<T> = (data: T) => void;

export class EventBus {
  private listeners = new Map<string, Set<EventHandler<unknown>>>();

  on<K extends keyof GameEventMap>(event: K, handler: EventHandler<GameEventMap[K]>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    const handlers = this.listeners.get(event)!;
    handlers.add(handler as EventHandler<unknown>);

    // Return unsubscribe function
    return () => {
      handlers.delete(handler as EventHandler<unknown>);
    };
  }

  emit<K extends keyof GameEventMap>(event: K, data: GameEventMap[K]): void {
    const handlers = this.listeners.get(event);
    if (handlers) {
      handlers.forEach(handler => handler(data));
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}
