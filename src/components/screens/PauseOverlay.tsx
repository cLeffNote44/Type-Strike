// ── PauseOverlay — shown when game is paused ──

interface PauseOverlayProps {
  onResume: () => void;
  onMainMenu: () => void;
}

export function PauseOverlay({ onResume, onMainMenu }: PauseOverlayProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a0f]/80 z-50 backdrop-blur-sm">
      <h2 className="text-3xl font-bold text-gray-300 mb-8 tracking-wider">PAUSED</h2>

      <div className="flex flex-col gap-3">
        <button
          onClick={onResume}
          className="px-8 py-3 bg-cyan-900/50 border border-cyan-700 rounded-lg
                     text-cyan-300 font-bold hover:bg-cyan-800/60 hover:border-cyan-500 transition-all"
        >
          RESUME
        </button>
        <button
          onClick={onMainMenu}
          className="px-8 py-3 bg-gray-800/50 border border-gray-600 rounded-lg
                     text-gray-300 font-bold hover:bg-gray-700/60 hover:border-gray-500 transition-all"
        >
          QUIT TO MENU
        </button>
      </div>

      <div className="mt-6 text-gray-600 text-xs">Press ESC to resume</div>
    </div>
  );
}
