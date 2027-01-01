import { useState } from 'react';
import { X } from 'lucide-react';
import type { GameEntry } from '../types/game';
import { buildIframeHtml, sanitizeIframeUrl, slugifyId } from '../utils/iframe';

interface AddGameModalProps {
  existingIds: string[];
  onClose: () => void;
  onAdd: (game: GameEntry) => void;
}

export function AddGameModal({ existingIds, onClose, onAdd }: AddGameModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Arcade');
  const [players, setPlayers] = useState('1 Player');
  const [controls, setControls] = useState('Keyboard / Mouse');
  const [description, setDescription] = useState('');
  const [sourceInput, setSourceInput] = useState('');
  const [error, setError] = useState('');

  const previewUrl = sanitizeIframeUrl(sourceInput);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Please enter a game title.');
      return;
    }
    const safeUrl = sanitizeIframeUrl(sourceInput);
    if (!safeUrl) {
      setError('Please enter a valid https:// URL, ./games/*.html path, or <iframe> HTML tag.');
      return;
    }
    let id = slugifyId(cleanTitle);
    if (existingIds.includes(id)) {
      id = `${id}-${Date.now().toString().slice(-4)}`;
    }
    const newGame: GameEntry = {
      id,
      title: cleanTitle,
      category,
      players: players.trim() || '1 Player',
      controls: controls.trim() || 'Keyboard / Mouse',
      description: description.trim() || 'Custom game saved as an iframe entry.',
      thumbnail: '',
      iframeUrl: safeUrl,
      iframeHtml: buildIframeHtml(safeUrl, cleanTitle),
      isCustom: true,
    };
    onAdd(newGame);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-game-heading"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="add-game-heading" className="text-xl font-bold text-slate-900">
              Add Game to JSON Library
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Saved in your browser and included when you download <code className="font-mono text-xs">games.json</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="game-title" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Game Title
            </label>
            <input
              id="game-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Checkers"
              className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="game-source" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Iframe URL or Full &lt;iframe&gt; Tag
            </label>
            <textarea
              id="game-source"
              rows={3}
              value={sourceInput}
              onChange={(e) => setSourceInput(e.target.value)}
              placeholder={'./games/snake.html  or  <iframe src="https://example.com/game"></iframe>'}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm font-mono text-slate-900 focus:border-blue-600"
            />
            {previewUrl && (
              <p className="mt-1.5 text-xs text-emerald-700 font-mono truncate">
                Extracted src: {previewUrl}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="game-category" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Category
              </label>
              <select
                id="game-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:border-blue-600"
              >
                <option value="Arcade">Arcade</option>
                <option value="Puzzle">Puzzle</option>
                <option value="Strategy">Strategy</option>
                <option value="Classic">Classic</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
            <div>
              <label htmlFor="game-players" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Players
              </label>
              <input
                id="game-players"
                type="text"
                value={players}
                onChange={(e) => setPlayers(e.target.value)}
                placeholder="1 Player"
                className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="game-controls" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Controls
            </label>
            <input
              id="game-controls"
              type="text"
              value={controls}
              onChange={(e) => setControls(e.target.value)}
              placeholder="Arrow keys, mouse, or touch"
              className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="game-desc" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Short Description
            </label>
            <input
              id="game-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary shown on the game card"
              className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:border-blue-600"
            />
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              Save Game
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
