// ── HighScores — top scores per game mode ──

import { useState } from 'react';
import { GameMode } from '../../types/game';
import type { HighScoreEntry } from '../../hooks/useHighScores';

interface HighScoresProps {
  getScoresForMode: (mode: GameMode) => HighScoreEntry[];
  onBack: () => void;
}

export function HighScores({ getScoresForMode, onBack }: HighScoresProps) {
  const [activeMode, setActiveMode] = useState<GameMode>(GameMode.Classic);
  const scores = getScoresForMode(activeMode);

  const modes = [
    { mode: GameMode.Classic, label: 'CLASSIC' },
    { mode: GameMode.Survival, label: 'SURVIVAL' },
    { mode: GameMode.Custom, label: 'CUSTOM' },
  ];

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a0f] z-50">
      <h2 className="text-3xl font-bold text-white mb-6 tracking-wider">HIGH SCORES</h2>

      {/* Mode tabs */}
      <div className="flex gap-2 mb-6">
        {modes.map(({ mode, label }) => (
          <button
            key={mode}
            onClick={() => setActiveMode(mode)}
            className={`px-4 py-2 rounded text-sm font-bold transition-all ${
              activeMode === mode
                ? 'bg-cyan-900/60 border border-cyan-600 text-cyan-300'
                : 'bg-gray-800/40 border border-gray-700 text-gray-500 hover:text-gray-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Score table */}
      {scores.length === 0 ? (
        <div className="text-gray-600 text-sm py-8">No scores yet. Play a game!</div>
      ) : (
        <table className="text-sm border-collapse">
          <thead>
            <tr className="text-gray-500">
              <th className="px-4 py-2 text-left">#</th>
              <th className="px-4 py-2 text-right">Score</th>
              <th className="px-4 py-2 text-right">WPM</th>
              <th className="px-4 py-2 text-right">Accuracy</th>
              <th className="px-4 py-2 text-right">Combo</th>
              <th className="px-4 py-2 text-right">Wave</th>
              <th className="px-4 py-2 text-right">Date</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((s, i) => (
              <tr key={i} className={i === 0 ? 'text-yellow-300' : 'text-gray-300'}>
                <td className="px-4 py-2">{i + 1}</td>
                <td className="px-4 py-2 text-right font-bold">{s.score.toLocaleString()}</td>
                <td className="px-4 py-2 text-right">{s.wpm}</td>
                <td className="px-4 py-2 text-right">{s.accuracy.toFixed(1)}%</td>
                <td className="px-4 py-2 text-right">{s.maxCombo}x</td>
                <td className="px-4 py-2 text-right">{s.wave}</td>
                <td className="px-4 py-2 text-right text-gray-500">
                  {new Date(s.date).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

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
