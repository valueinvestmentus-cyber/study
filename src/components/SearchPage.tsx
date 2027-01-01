import { useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  Globe,
  Maximize2,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type { GameEntry } from '../types/game';
import type { WebtoonEntry } from '../types/webtoon';
import { sanitizeIframeUrl } from '../utils/iframe';
import { GameCard } from './GameCard';

interface SearchPageProps {
  games: GameEntry[];
  webtoons: WebtoonEntry[];
  favorites: string[];
  onPlayGame: (game: GameEntry) => void;
  onToggleFavorite: (gameId: string) => void;
}

const QUICK_SITES = [
  {
    title: 'Wikipedia',
    url: 'https://en.m.wikipedia.org/wiki/Main_Page',
    note: 'Encyclopedia reference',
  },
  {
    title: 'DuckDuckGo Lite',
    url: 'https://lite.duckduckgo.com/lite/',
    note: 'Lightweight search',
  },
  {
    title: 'Local Snake HTML',
    url: './games/snake.html',
    note: 'Offline arcade file',
  },
  {
    title: 'Local Block Stack',
    url: './games/blocks.html',
    note: 'Offline puzzle file',
  },
];

export function SearchPage({
  games,
  webtoons,
  favorites,
  onPlayGame,
  onToggleFavorite,
}: SearchPageProps) {
  const [query, setQuery] = useState('');
  const [viewerInput, setViewerInput] = useState('');
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const [activeLabel, setActiveLabel] = useState<string>('');
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const frameWrapRef = useRef<HTMLDivElement>(null);

  const matchedGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return games;
    return games.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.controls.toLowerCase().includes(q) ||
        g.iframeUrl.toLowerCase().includes(q)
    );
  }, [games, query]);

  const matchedWebtoons = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return webtoons.slice(0, 6);
    return webtoons.filter(
      (w) =>
        w.title.toLowerCase().includes(q) ||
        w.koreanTitle.toLowerCase().includes(q) ||
        w.author.toLowerCase().includes(q) ||
        w.genre.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q) ||
        w.titleId.includes(q)
    );
  }, [webtoons, query]);

  function openInViewer(raw: string, label?: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    // Detect if user entered a URL, iframe tag, or local path vs. a plain search phrase
    const looksLikeUrlOrIframe =
      /^<iframe/i.test(trimmed) ||
      /^https?:\/\//i.test(trimmed) ||
      trimmed.startsWith('./') ||
      trimmed.startsWith('/') ||
      trimmed.startsWith('games/') ||
      /^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed);

    if (looksLikeUrlOrIframe) {
      const safeUrl = sanitizeIframeUrl(trimmed);
      if (!safeUrl) {
        setError('Please enter a valid http/https URL, iframe tag, or local ./games/*.html path.');
        return;
      }
      setError('');
      setActiveUrl(safeUrl);
      setActiveLabel(label || safeUrl);
      setReloadKey((k) => k + 1);
      return;
    }

    // Plain search phrase -> load Wikipedia search or provide direct search link
    const searchUrl = `https://en.m.wikipedia.org/w/index.php?search=${encodeURIComponent(trimmed)}`;
    setError('');
    setActiveUrl(searchUrl);
    setActiveLabel(`Wikipedia search: ${trimmed}`);
    setReloadKey((k) => k + 1);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    openInViewer(viewerInput);
  }

  function handleFullscreen() {
    const el = frameWrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  }

  return (
    <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Unified Search Header */}
      <div className="max-w-3xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Search games &amp; open frame viewer
        </h1>
        <p className="mt-2.5 text-base text-slate-600 leading-relaxed">
          Filter every local game stored in <code className="font-mono text-sm text-slate-800 bg-slate-200/70 px-1.5 py-0.5 rounded">games.json</code>, or paste any embeddable URL or <code className="font-mono text-sm text-slate-800 bg-slate-200/70 px-1.5 py-0.5 rounded">&lt;iframe&gt;</code> tag to open it inside the sandboxed viewer below.
        </p>
      </div>

      {/* Sandboxed URL / Search Viewer */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-bold text-slate-900">Open Frame Viewer</h2>
          <p className="text-sm text-slate-600">
            Enter a website address, paste an <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">&lt;iframe&gt;</code> tag, or type a topic to search Wikipedia.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Globe
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={viewerInput}
              onChange={(e) => setViewerInput(e.target.value)}
              placeholder="Paste https:// URL, ./games/snake.html, <iframe>, or search topic..."
              className="w-full h-11 pl-10 pr-9 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
            />
            {viewerInput && (
              <button
                type="button"
                onClick={() => setViewerInput('')}
                aria-label="Clear URL input"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="h-11 px-5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Open in Frame
          </button>
        </form>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-sm">
          <span className="text-xs font-medium text-slate-500">Quick open:</span>
          {QUICK_SITES.map((site) => (
            <button
              key={site.title}
              type="button"
              onClick={() => {
                setViewerInput(site.url);
                openInViewer(site.url, site.title);
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer whitespace-nowrap"
            >
              {site.title}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-500 leading-relaxed pt-1 border-t border-slate-100">
          Note: Static HTML, CSS, and JavaScript cannot bypass school network firewalls (such as FCPS DNS filters) or websites that forbid embedding via <code className="font-mono">X-Frame-Options</code>. If an external page stays blank inside the frame, use <strong>Open in new tab</strong> or host the game locally inside <code className="font-mono">games.json</code>.
        </p>

        {activeUrl && (
          <div className="space-y-2.5 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <div className="min-w-0">
                <span className="font-semibold text-slate-900 truncate block">
                  {activeLabel}
                </span>
                <span className="text-xs font-mono text-slate-500 truncate block max-w-[560px]">
                  {activeUrl}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setReloadKey((k) => k + 1)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reload
                </button>
                <button
                  type="button"
                  onClick={handleFullscreen}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Fullscreen
                </button>
                <a
                  href={activeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  Open in new tab
                </a>
                <button
                  type="button"
                  onClick={() => setActiveUrl(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                >
                  Close
                </button>
              </div>
            </div>

            <div
              ref={frameWrapRef}
              className="w-full h-[460px] rounded-xl overflow-hidden border border-slate-300 bg-white"
            >
              <iframe
                key={`${activeUrl}-${reloadKey}`}
                src={activeUrl}
                title={activeLabel || 'Embedded viewer'}
                sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock"
                allowFullScreen
                className="w-full h-full border-0 bg-white"
              />
            </div>
          </div>
        )}
      </div>

      {/* Instant Local Games Search */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Search Local Games Library
            </h2>
            <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
              {matchedGames.length} {matchedGames.length === 1 ? 'game' : 'games'} matching your query
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, categories, controls..."
              aria-label="Search local games"
              className="w-full h-10 pl-10 pr-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
            />
          </div>
        </div>

        {matchedGames.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {matchedGames.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                isFavorite={favorites.includes(game.id)}
                onPlay={onPlayGame}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-base font-semibold text-slate-900">
              No local games match &ldquo;{query}&rdquo;
            </p>
            <p className="text-sm text-slate-600 mt-1">
              Try searching a category like Puzzle, Arcade, Strategy, or Classic.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-4 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        )}
      </div>

      {/* Matching Korean Webtoons */}
      <div className="space-y-4 pt-2">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Korean Webtoons (Naver Webtoon)
          </h2>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            {matchedWebtoons.length} {matchedWebtoons.length === 1 ? 'series' : 'series'} shown from webtoons.json
          </p>
        </div>

        {matchedWebtoons.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchedWebtoons.map((w) => (
              <div
                key={w.id}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-2 hover:border-slate-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {w.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      <span>{w.koreanTitle}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{w.genre}</span>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">
                    {w.titleId}
                  </span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {w.description}
                </p>
                <div className="mt-auto pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
                  <a
                    href={w.naverUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
                  >
                    Read on Naver
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setViewerInput(w.naverUrl);
                      openInViewer(w.naverUrl, `${w.title} (${w.koreanTitle})`);
                    }}
                    className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                  >
                    Try frame
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No Korean webtoons match &ldquo;{query}&rdquo;.
          </p>
        )}
      </div>
    </section>
  );
}
