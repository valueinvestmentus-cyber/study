import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Maximize2,
  RotateCcw,
  Star,
} from 'lucide-react';
import type { GameEntry } from '../types/game';

interface GamePlayerProps {
  game: GameEntry;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: (gameId: string) => void;
}

export function GamePlayer({
  game,
  isFavorite,
  onBack,
  onToggleFavorite,
}: GamePlayerProps) {
  const frameWrapRef = useRef<HTMLDivElement>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [showJson, setShowJson] = useState(false);
  const [copied, setCopied] = useState(false);

  function handleFullscreen() {
    const el = frameWrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  }

  async function handleCopyIframe() {
    try {
      await navigator.clipboard.writeText(game.iframeHtml);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const jsonPreview = JSON.stringify(
    {
      id: game.id,
      title: game.title,
      category: game.category,
      description: game.description,
      controls: game.controls,
      players: game.players,
      iframeUrl: game.iframeUrl,
      iframeHtml: game.iframeHtml,
    },
    null,
    2
  );

  return (
    <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-2 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Games
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {game.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            <span>{game.category}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{game.players}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{game.controls}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(game.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              isFavorite
                ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Star
              className="w-4 h-4"
              fill={isFavorite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            {isFavorite ? 'Favorited' : 'Favorite'}
          </button>

          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Reload
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Maximize2 className="w-4 h-4" aria-hidden="true" />
            Fullscreen
          </button>
        </div>
      </div>

      {/* Main Iframe Stage */}
      <div
        ref={frameWrapRef}
        className="w-full aspect-[16/10] min-h-[420px] max-h-[72vh] bg-slate-900 border border-slate-300 rounded-xl overflow-hidden"
      >
        <iframe
          key={`${game.id}-${reloadKey}`}
          src={game.iframeUrl}
          title={game.title}
          sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock"
          allowFullScreen
          className="w-full h-full border-0 bg-slate-900"
        />
      </div>

      {/* Footer Utility Strip */}
      <div className="mt-4 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
          {game.description}
        </p>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowJson((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
            {showJson ? 'Hide JSON' : 'View JSON Entry'}
          </button>

          <button
            type="button"
            onClick={handleCopyIframe}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {copied ? 'Copied iframe' : 'Copy iframe'}
          </button>

          <a
            href={game.iframeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            Open file
          </a>
        </div>
      </div>

      {showJson && (
        <div className="mt-3 bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto code-scroll border border-slate-800">
          <pre className="text-xs font-mono leading-relaxed">{jsonPreview}</pre>
        </div>
      )}
    </section>
  );
}
