// ── CustomTextInput — user pastes their own text to practice with ──

import { useState } from 'react';

interface CustomTextInputProps {
  onStart: (words: string[]) => void;
  onBack: () => void;
}

export function CustomTextInput({ onStart, onBack }: CustomTextInputProps) {
  const [text, setText] = useState('');

  const handleStart = () => {
    // Parse text into words: split on whitespace, filter out empties,
    // strip punctuation, lowercase, deduplicate, min 2 chars
    const words = text
      .toLowerCase()
      .split(/\s+/)
      .map(w => w.replace(/[^a-z]/g, ''))
      .filter(w => w.length >= 2)
      .filter((w, i, arr) => arr.indexOf(w) === i);

    if (words.length < 5) return; // need at least 5 unique words

    onStart(words);
  };

  const wordCount = text
    .toLowerCase()
    .split(/\s+/)
    .map(w => w.replace(/[^a-z]/g, ''))
    .filter(w => w.length >= 2)
    .filter((w, i, arr) => arr.indexOf(w) === i)
    .length;

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a0f] z-50">
      <h2 className="text-3xl font-bold text-white mb-2 tracking-wider">CUSTOM TEXT</h2>
      <p className="text-gray-500 text-sm mb-6">
        Paste any text below. Words will be extracted and used as targets.
      </p>

      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Paste your text here... (articles, code comments, study notes, anything!)"
        className="w-[500px] h-48 bg-gray-900/80 border border-gray-700 rounded-lg p-4
                   text-gray-300 text-sm resize-none focus:outline-none focus:border-cyan-600
                   placeholder-gray-600"
        autoFocus
      />

      <div className="mt-3 text-sm text-gray-500">
        {wordCount} unique words found {wordCount < 5 && '(need at least 5)'}
      </div>

      <div className="flex gap-4 mt-6">
        <button
          onClick={handleStart}
          disabled={wordCount < 5}
          className={`px-8 py-3 rounded-lg font-bold transition-all ${
            wordCount >= 5
              ? 'bg-cyan-900/50 border border-cyan-700 text-cyan-300 hover:bg-cyan-800/60 hover:border-cyan-500'
              : 'bg-gray-800/30 border border-gray-700 text-gray-600 cursor-not-allowed'
          }`}
        >
          START
        </button>
        <button
          onClick={onBack}
          className="px-8 py-3 bg-gray-800/50 border border-gray-600 rounded-lg
                     text-gray-300 font-bold hover:bg-gray-700/60 hover:border-gray-500 transition-all"
        >
          BACK
        </button>
      </div>
    </div>
  );
}
