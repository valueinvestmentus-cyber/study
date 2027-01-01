import { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import type { WebtoonEntry } from '../types/webtoon';
import { downloadJsonFile } from '../utils/iframe';

interface WebtoonsPageProps {
  webtoons: WebtoonEntry[];
  bookmarks: string[];
  loading: boolean;
  onToggleBookmark: (id: string) => void;
}

const ACCENT_GRADIENTS: Record<string, string> = {
  'tower-of-god': 'from-blue-900 to-slate-900',
  'omniscient-reader': 'from-slate-800 to-slate-950',
  lookism: 'from-slate-700 to-slate-900',
  'return-mount-hua': 'from-rose-900 to-slate-900',
  eleceed: 'from-sky-700 to-slate-900',
  'sweet-home': 'from-red-900 to-slate-950',
  'true-beauty': 'from-pink-700 to-slate-900',
  'god-of-high-school': 'from-amber-700 to-slate-900',
  'manager-kim': 'from-zinc-800 to-slate-950',
  'yumis-cells': 'from-teal-700 to-slate-900',
  'cheese-in-the-trap': 'from-indigo-700 to-slate-900',
  'sound-of-your-heart': 'from-emerald-700 to-slate-900',
};

export function WebtoonsPage({
  webtoons,
  bookmarks,
  loading,
  onToggleBookmark,
}: WebtoonsPageProps) {
  const [genre, setGenre] = useState('All');
  const [query, setQuery] = useState('');
  const [showJson, setShowJson] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<WebtoonEntry | null>(null);

  const genres = useMemo(() => {
    const set = new Set<string>();
    webtoons.forEach((w) => set.add(w.genre));
    return ['All', ...Array.from(set)];
  }, [webtoons]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return webtoons.filter((w) => {
      if (genre === 'Bookmarked') {
        if (!bookmarks.includes(w.id)) return false;
      } else if (genre !== 'All' && w.genre !== genre) {
        return false;
      }
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.koreanTitle.toLowerCase().includes(q) ||
        w.author.toLowerCase().includes(q) ||
        w.genre.toLowerCase().includes(q) ||
        w.titleId.includes(q)
      );
    });
  }, [webtoons, genre, query, bookmarks]);

  const exportPayload = useMemo(
    () => ({
      version: '1.0',
      source: 'Naver Webtoon (comic.naver.com)',
      description:
        'Curated catalog of Korean webtoons hosted on Naver Webtoon. External reading links open the official comic.naver.com series page.',
      webtoons,
    }),
    [webtoons]
  );

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1800);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Korean Webtoons
          </h1>
          <p className="mt-2.5 text-base text-slate-600 leading-relaxed">
            Browse popular series from Naver Webtoon (<code className="font-mono text-sm bg-slate-200/70 px-1.5 py-0.5 rounded">comic.naver.com</code>), stored in <code className="font-mono text-sm bg-slate-200/70 px-1.5 py-0.5 rounded">public/webtoons.json</code>. Each card links straight to the official Naver Webtoon episode list.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowJson((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Code2 className="w-4 h-4" aria-hidden="true" />
            {showJson ? 'Hide JSON' : 'View webtoons.json'}
          </button>
          <button
            type="button"
            onClick={() => downloadJsonFile('webtoons.json', exportPayload)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Download JSON
          </button>
        </div>
      </div>

      {showJson && (
        <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between gap-4">
            <span className="text-xs font-mono text-slate-300">webtoons.json</span>
            <button
              type="button"
              onClick={() => copyText('full-json', JSON.stringify(exportPayload, null, 2))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-slate-800 text-slate-100 hover:bg-slate-700 cursor-pointer whitespace-nowrap"
            >
              {copiedId === 'full-json' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {copiedId === 'full-json' ? 'Copied' : 'Copy JSON'}
            </button>
          </div>
          <pre className="p-5 text-xs font-mono text-slate-200 overflow-x-auto max-h-[380px] code-scroll leading-relaxed">
            {JSON.stringify(exportPayload, null, 2)}
          </pre>
        </div>
      )}

      {/* Optional Embed Attempt Viewer */}
      {previewItem && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">
                {previewItem.title} · {previewItem.koreanTitle}
              </div>
              <div className="text-xs font-mono text-slate-500 truncate max-w-[520px]">
                {previewItem.naverUrl}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={previewItem.naverUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                Open on Naver Webtoon
              </a>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
            Naver Webtoon blocks direct iframe embedding via browser security headers (<code className="font-mono">X-Frame-Options</code>). If the frame below appears blank or refused to connect, click <strong>Open on Naver Webtoon</strong>.
          </div>
          <iframe
            src={previewItem.naverUrl}
            title={`${previewItem.title} preview`}
            referrerPolicy="no-referrer"
            className="w-full h-[460px] border-0 bg-white"
          />
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto"
          role="tablist"
          aria-label="Filter webtoons by genre"
        >
          {genres.map((g) => {
            const active = genre === g;
            return (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setGenre(g)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {g}
              </button>
            );
          })}
          <button
            type="button"
            role="tab"
            aria-selected={genre === 'Bookmarked'}
            onClick={() => setGenre('Bookmarked')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              genre === 'Bookmarked'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Saved ({bookmarks.length})
          </button>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search English, 한글, author..."
            aria-label="Search Korean webtoons"
            className="w-full h-10 pl-10 pr-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
          />
        </div>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
            >
              <div className="h-36 bg-slate-200" />
              <div className="p-4 space-y-2.5">
                <div className="h-4 bg-slate-200 rounded w-2/3" />
                <div className="h-3 bg-slate-100 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const isSaved = bookmarks.includes(item.id);
            return (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
              >
                {/* Clean Editorial Typographic Cover */}
                <a
                  href={item.naverUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-5 text-white relative overflow-hidden min-h-[126px] flex flex-col justify-between bg-gradient-to-br ${
                    ACCENT_GRADIENTS[item.id] || 'from-slate-800 to-slate-950'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 text-xs text-white/80">
                    <span>{item.genre}</span>
                    <span className="font-mono tabular-nums">ID {item.titleId}</span>
                  </div>
                  <div className="pt-5">
                    <div className="text-2xl font-extrabold tracking-tight leading-tight">
                      {item.koreanTitle}
                    </div>
                    <div className="text-sm font-medium text-white/85 mt-0.5 truncate">
                      {item.title}
                    </div>
                  </div>
                </a>

                <div className="p-4 flex flex-col flex-1 gap-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs text-slate-500 min-w-0">
                      <span className="font-medium text-slate-700">{item.author}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{item.status}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(item.id)}
                      aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
                      aria-pressed={isSaved}
                      className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                        isSaved
                          ? 'text-blue-600 bg-blue-50 hover:bg-blue-100'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={isSaved ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>

                  <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <a
                      href={item.naverUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
                    >
                      Read on Naver
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => copyText(item.id, item.iframeHtml)}
                        className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                      >
                        {copiedId === item.id ? 'Copied' : 'Copy iframe'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewItem(item);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                      >
                        Try frame
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-base font-semibold text-slate-900">No webtoons match your filter</p>
          <button
            type="button"
            onClick={() => {
              setGenre('All');
              setQuery('');
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Honest compatibility footer note */}
      <p className="text-xs text-slate-500 leading-relaxed max-w-3xl">
        All links point directly to official series pages on Naver Webtoon (<code className="font-mono">comic.naver.com</code>). No copyrighted episodes or artwork are copied or rehosted. Availability on managed school computers depends on local network filters.
      </p>
    </section>
  );
}
