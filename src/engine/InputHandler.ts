// ── InputHandler — keyboard processing, word targeting, letter consumption ──

import { WordEntity } from './entities/WordEntity';
import { EventBus } from '../types/events';

export class InputHandler {
  private keyQueue: string[] = [];
  private boundKeyDown: (e: KeyboardEvent) => void;

  constructor() {
    this.boundKeyDown = this.onKeyDown.bind(this);
    window.addEventListener('keydown', this.boundKeyDown);
  }

  private onKeyDown(e: KeyboardEvent) {
    // Ignore modifier-only keys, function keys, etc.
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' || e.key === 'Tab') return;

    // Only queue printable characters
    if (e.key.length === 1) {
      e.preventDefault();
      this.keyQueue.push(e.key.toLowerCase());
    }
  }

  /**
   * Process all queued keys against active words.
   * Returns events for the scoring system to handle.
   */
  flush(
    words: WordEntity[],
    centerX: number,
    centerY: number,
    eventBus: EventBus,
  ): { lettersTyped: number; mistakes: number; wordsCompleted: WordEntity[] } {
    let lettersTyped = 0;
    let mistakes = 0;
    const wordsCompleted: WordEntity[] = [];

    for (const key of this.keyQueue) {
      const targeted = words.find(w => w.active && w.isTargeted);

      if (targeted) {
        // We're locked onto a word — check if the key matches
        const nextLetter = targeted.lettersRemaining[0]?.toLowerCase();
        if (key === nextLetter) {
          const letter = targeted.typeLetter();
          lettersTyped++;

          eventBus.emit('letter:destroyed', {
            letter,
            x: targeted.x,
            y: targeted.y,
            tier: targeted.tier,
          });

          // Check if word is completed
          if (targeted.isDestroyed) {
            targeted.active = false;
            targeted.isTargeted = false;
            wordsCompleted.push(targeted);

            eventBus.emit('word:destroyed', {
              word: targeted.text,
              x: targeted.x,
              y: targeted.y,
              tier: targeted.tier,
              isBoss: targeted.isBoss,
            });
          }
        } else {
          // Mistype!
          mistakes++;
          targeted.applyMistypePenalty();
          eventBus.emit('mistype', { key });
        }
      } else {
        // No word targeted — find the closest word whose first letter matches
        const candidates = words
          .filter(w => w.active && !w.isTargeted && w.lettersRemaining[0]?.toLowerCase() === key)
          .sort((a, b) => a.distanceFromCenter - b.distanceFromCenter);

        if (candidates.length > 0) {
          const target = candidates[0];
          target.isTargeted = true;
          const letter = target.typeLetter();
          lettersTyped++;

          eventBus.emit('letter:destroyed', {
            letter,
            x: target.x,
            y: target.y,
            tier: target.tier,
          });

          // Single-letter word?
          if (target.isDestroyed) {
            target.active = false;
            target.isTargeted = false;
            wordsCompleted.push(target);

            eventBus.emit('word:destroyed', {
              word: target.text,
              x: target.x,
              y: target.y,
              tier: target.tier,
              isBoss: target.isBoss,
            });
          }
        } else {
          // No matching word — it's a mistype
          mistakes++;
          eventBus.emit('mistype', { key });
        }
      }
    }

    this.keyQueue = [];
    return { lettersTyped, mistakes, wordsCompleted };
  }

  destroy() {
    window.removeEventListener('keydown', this.boundKeyDown);
  }
}
