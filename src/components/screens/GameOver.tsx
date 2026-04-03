// ── GameOver — end-of-game stats screen ──

import type { GameStats } from '../../types/game';

interface GameOverProps {
  stats: GameStats;
  onRestart: () => void;
  onMainMenu: () => void;
}

export function GameOver({ stats, onRestart, onMainMenu }: GameOverProps) {
  const minutes = Math.floor(stats.timeAlive / 60);
  const seconds = Math.floor(stats.timeAlive % 60);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a0f]/95 z-50 backdrop-blur-sm">
      <h2 className="text-4xl font-bold text-red-400 mb-8 tracking-wider">GAME OVER</h2>

      {/* Score */}
      <div className="text-5xl font-bold text-white mb-8">
        {stats.score.toLocaleString()}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-x-12 gap-y-4 mb-10 text-sm">
        <StatRow label="Words Destroyed" value={stats.wordsDestroyed.toString()} />
        <StatRow label="Letters Typed" value={stats.lettersTyped.toString()} />
        <StatRow label="WPM" value={`${stats.wpm}`} highlight />
        <StatRow label="Accuracy" value={`${stats.accuracy.toFixed(1)}%`} highlight />
        <StatRow label="Max Combo" value={`${stats.maxCombo}x`} />
        <StatRow label="Mistakes" value={stats.mistakes.toString()} />
        <StatRow label="Wave Reached" value={stats.wave.toString()} />
        <StatRow label="Time Alive" value={`${minutes}:${seconds.toString().padStart(2, '0')}`} />
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <button
          onClick={onRestart}
          className="px-8 py-3 bg-cyan-900/50 border border-cyan-700 rounded-lg
                     text-cyan-300 font-bold hover:bg-cyan-800/60 hover:border-cyan-500 transition-all"
        >
          PLAY AGAIN
        </button>
        <button
          onClick={onMainMenu}
          className="px-8 py-3 bg-gray-800/50 border border-gray-600 rounded-lg
                     text-gray-300 font-bold hover:bg-gray-700/60 hover:border-gray-500 transition-all"
        >
          MAIN MENU
        </button>
      </div>
    </div>
  );
}

function StatRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <>
      <span className="text-gray-500 text-right">{label}</span>
      <span className={`font-bold ${highlight ? 'text-cyan-400' : 'text-white'}`}>{value}</span>
    </>
  );
}
