// ── MainMenu — title screen with mode selection ──

import { GameMode } from '../../types/game';

interface MainMenuProps {
  onStart: (mode: GameMode) => void;
  onHighScores: () => void;
  onSettings: () => void;
}

export function MainMenu({ onStart, onHighScores, onSettings }: MainMenuProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a0f] z-50">
      {/* Title */}
      <h1 className="text-6xl font-bold tracking-wider mb-2">
        <span className="text-cyan-400">TYPE</span>
        <span className="text-white">STRIKE</span>
      </h1>
      <p className="text-gray-500 text-sm mb-12 tracking-widest uppercase">
        Destroy words. Improve your typing.
      </p>

      {/* Mode buttons */}
      <div className="flex flex-col gap-4 w-72">
        <button
          onClick={() => onStart(GameMode.Classic)}
          className="px-8 py-4 bg-cyan-900/40 border border-cyan-700/60 rounded-lg
                     text-cyan-300 text-lg font-bold tracking-wide
                     hover:bg-cyan-800/50 hover:border-cyan-500 transition-all
                     hover:shadow-[0_0_20px_rgba(34,211,238,0.15)]"
        >
          CLASSIC MODE
          <div className="text-xs text-gray-500 font-normal mt-1">15 waves of increasing difficulty</div>
        </button>

        <button
          onClick={() => onStart(GameMode.Survival)}
          className="px-8 py-4 bg-purple-900/40 border border-purple-700/60 rounded-lg
                     text-purple-300 text-lg font-bold tracking-wide
                     hover:bg-purple-800/50 hover:border-purple-500 transition-all
                     hover:shadow-[0_0_20px_rgba(168,85,247,0.15)]"
        >
          SURVIVAL MODE
          <div className="text-xs text-gray-500 font-normal mt-1">Endless. How long can you last?</div>
        </button>

        <button
          onClick={() => onStart(GameMode.Custom)}
          className="px-8 py-4 bg-gray-800/40 border border-gray-600/60 rounded-lg
                     text-gray-300 text-lg font-bold tracking-wide
                     hover:bg-gray-700/50 hover:border-gray-500 transition-all
                     hover:shadow-[0_0_20px_rgba(156,163,175,0.1)]"
        >
          CUSTOM TEXT
          <div className="text-xs text-gray-500 font-normal mt-1">Practice with your own words</div>
        </button>
      </div>

      {/* Secondary buttons */}
      <div className="flex gap-4 mt-8">
        <button
          onClick={onHighScores}
          className="px-6 py-2 bg-transparent border border-gray-700 rounded-lg
                     text-gray-500 text-sm hover:text-gray-300 hover:border-gray-500 transition-all"
        >
          HIGH SCORES
        </button>
        <button
          onClick={onSettings}
          className="px-6 py-2 bg-transparent border border-gray-700 rounded-lg
                     text-gray-500 text-sm hover:text-gray-300 hover:border-gray-500 transition-all"
        >
          SETTINGS
        </button>
      </div>

      {/* Controls hint */}
      <div className="mt-6 text-gray-600 text-xs tracking-wide">
        Type to destroy incoming words &bull; ESC to pause
      </div>
    </div>
  );
}
