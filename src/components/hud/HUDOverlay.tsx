// ── HUDOverlay — displays score, combo, HP, WPM, etc. over the canvas ──

import { PowerUpType, type HUDState } from '../../types/game';

interface HUDOverlayProps {
  hud: HUDState;
  onUsePowerUp: (type: PowerUpType) => void;
}

export function HUDOverlay({ hud, onUsePowerUp }: HUDOverlayProps) {
  const hpDots = Array.from({ length: hud.maxHp }, (_, i) => i < hud.hp);

  return (
    <div className="absolute inset-0 pointer-events-none z-10 p-4 flex flex-col justify-between">
      {/* Top bar */}
      <div className="flex justify-between items-start">
        {/* Score */}
        <div>
          <div className="text-3xl font-bold text-white tracking-wider">
            {hud.score.toLocaleString()}
          </div>
          <div className="text-sm text-gray-400 mt-1">
            Wave {hud.wave}
          </div>
        </div>

        {/* Stats */}
        <div className="text-right">
          <div className="text-lg text-cyan-400">
            {hud.wpm} <span className="text-xs text-gray-500">WPM</span>
          </div>
          <div className="text-sm text-gray-400">
            {hud.accuracy}% accuracy
          </div>
        </div>
      </div>

      {/* Middle — active word indicator */}
      {hud.activeWord && (
        <div className="self-center text-sm text-gray-500 tracking-widest uppercase">
          targeting: {hud.activeWord}
        </div>
      )}

      {/* Bottom bar */}
      <div className="flex justify-between items-end">
        {/* HP */}
        <div className="flex gap-2">
          {hpDots.map((alive, i) => (
            <div
              key={i}
              className={`w-5 h-5 rounded-full border-2 transition-all duration-300 ${
                alive
                  ? 'bg-red-500 border-red-400 shadow-[0_0_8px_rgba(239,68,68,0.6)]'
                  : 'bg-transparent border-gray-700'
              }`}
            />
          ))}
        </div>

        {/* Combo */}
        <div className="text-center">
          {hud.combo > 0 && (
            <div className={`text-2xl font-bold transition-all ${
              hud.multiplier >= 5 ? 'text-yellow-300 animate-pulse' :
              hud.multiplier >= 3 ? 'text-orange-400' :
              hud.multiplier >= 2 ? 'text-cyan-400' :
              'text-gray-300'
            }`}>
              {hud.combo}x <span className="text-sm">combo</span>
              <span className="ml-2 text-sm">({hud.multiplier}x)</span>
            </div>
          )}
        </div>

        {/* Power-ups */}
        <div className="flex gap-2 pointer-events-auto">
          {Object.entries(hud.powerUps).map(([type, count]) => (
            count > 0 && (
              <button
                key={type}
                onClick={() => onUsePowerUp(type as PowerUpType)}
                className={`px-3 py-1 rounded text-xs font-bold border transition-all
                  ${hud.activePowerUp === type
                    ? 'bg-yellow-500/30 border-yellow-400 text-yellow-300 animate-pulse'
                    : 'bg-gray-800/80 border-gray-600 text-gray-300 hover:border-gray-400'
                  }`}
                title={`${type} (${count})`}
              >
                {getPowerUpIcon(type as PowerUpType)} {count}
              </button>
            )
          ))}
        </div>
      </div>
    </div>
  );
}

function getPowerUpIcon(type: PowerUpType): string {
  switch (type) {
    case PowerUpType.SlowMo: return 'S';
    case PowerUpType.Shield: return 'D';
    case PowerUpType.ChainLightning: return 'L';
    case PowerUpType.EMP: return 'E';
  }
}
