// ── Settings — volume, mute toggle ──

import type { GameSettings } from '../../hooks/useSettings';

interface SettingsProps {
  settings: GameSettings;
  onUpdate: (partial: Partial<GameSettings>) => void;
  onBack: () => void;
}

export function Settings({ settings, onUpdate, onBack }: SettingsProps) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a0f] z-50">
      <h2 className="text-3xl font-bold text-white mb-8 tracking-wider">SETTINGS</h2>

      <div className="w-80 flex flex-col gap-6">
        {/* Volume */}
        <div>
          <label className="text-gray-400 text-sm block mb-2">
            Volume: {Math.round(settings.volume * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={Math.round(settings.volume * 100)}
            onChange={e => onUpdate({ volume: parseInt(e.target.value) / 100 })}
            className="w-full accent-cyan-500"
          />
        </div>

        {/* Mute */}
        <label className="flex items-center gap-3 text-gray-300 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.muted}
            onChange={e => onUpdate({ muted: e.target.checked })}
            className="w-4 h-4 accent-cyan-500"
          />
          Mute all audio
        </label>

        {/* Controls info */}
        <div className="mt-4 pt-4 border-t border-gray-800">
          <h3 className="text-gray-400 text-sm font-bold mb-3">CONTROLS</h3>
          <div className="text-gray-500 text-xs space-y-1">
            <div>Type letters to target and destroy words</div>
            <div>ESC — Pause / Resume</div>
            <div>Once you start typing a word, you must finish it</div>
            <div>Mistyped letters break your combo and speed up the word</div>
          </div>
        </div>

        {/* Scoring info */}
        <div className="pt-4 border-t border-gray-800">
          <h3 className="text-gray-400 text-sm font-bold mb-3">SCORING</h3>
          <div className="text-gray-500 text-xs space-y-1">
            <div>Perfect words build your combo multiplier (up to 5x)</div>
            <div>Combo 5 = Slow-Mo &bull; Combo 10 = Shield</div>
            <div>Combo 15 = Chain Lightning &bull; Combo 25 = EMP</div>
          </div>
        </div>
      </div>

      <button
        onClick={onBack}
        className="mt-8 px-8 py-3 bg-gray-800/50 border border-gray-600 rounded-lg
                   text-gray-300 font-bold hover:bg-gray-700/60 hover:border-gray-500 transition-all"
      >
        BACK
      </button>
    </div>
  );
}
