import { useRef, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { GameEntry } from '../types/game';
import {
  buildIframeHtml,
  downloadJsonFile,
  formatCatalogForExport,
  sanitizeIframeUrl,
  slugifyId,
} from '../utils/iframe';

interface JsonLibraryPageProps {
  games: GameEntry[];
  onPlayGame: (game: GameEntry) => void;
  onRemoveCustomGame: (gameId: string) => void;
  onImportGames: (games: GameEntry[]) => void;
  onResetCatalog: () => void;
}

export function JsonLibraryPage({
  games,
  onPlayGame,
  onRemoveCustomGame,
  onImportGames,
  onResetCatalog,
}: JsonLibraryPageProps) {
  const [copied, setCopied] = useState(false);
  const [importMessage, setImportMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportPayload = formatCatalogForExport(games);
  const formattedJson = JSON.stringify(exportPayload, null, 2);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(formattedJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function handleDownload() {
    downloadJsonFile('games.json', exportPayload);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const rawList = Array.isArray(parsed) ? parsed : parsed?.games;
        if (!Array.isArray(rawList)) {
          setImportMessage({
            type: 'err',
            text: 'Invalid format. Expected a JSON object with a "games" array.',
          });
          return;
        }
        const validGames: GameEntry[] = [];
        for (const item of rawList) {
          if (!item || typeof item !== 'object') continue;
          const title = String(item.title || '').trim();
          const rawSrc = String(item.iframeUrl || item.iframeHtml || item.src || '').trim();
          const safeUrl = sanitizeIframeUrl(rawSrc);
          if (!title || !safeUrl) continue;
          validGames.push({
            id: String(item.id || slugifyId(title)),
            title,
            category: String(item.category || 'Custom'),
            description: String(item.description || 'Imported iframe game entry.'),
            controls: String(item.controls || 'See game screen'),
            players: String(item.players || '1 Player'),
            thumbnail: typeof item.thumbnail === 'string' ? item.thumbnail : '',
            iframeUrl: safeUrl,
            iframeHtml: buildIframeHtml(safeUrl, title),
            isCustom: true,
          });
        }
        if (!validGames.length) {
          setImportMessage({
            type: 'err',
            text: 'No valid iframe entries were found in that JSON file.',
          });
          return;
        }
        onImportGames(validGames);
        setImportMessage({
          type: 'ok',
          text: `Imported ${validGames.length} game ${validGames.length === 1 ? 'entry' : 'entries'} from ${file.name}.`,
        });
      } catch {
        setImportMessage({
          type: 'err',
          text: 'Could not parse JSON file. Check for syntax errors.',
        });
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  }

  return (
    <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            games.json Library
          </h1>
          <p className="mt-2.5 text-base text-slate-600 leading-relaxed">
            Every game on this site is stored as an <code className="font-mono text-sm bg-slate-200/70 px-1.5 py-0.5 rounded">&lt;iframe&gt;</code> entry inside <code className="font-mono text-sm bg-slate-200/70 px-1.5 py-0.5 rounded">public/games.json</code>. Export, import, or inspect the raw JSON below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Import games JSON file"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Download games.json
          </button>
        </div>
      </div>

      {importMessage && (
        <div
          className={`text-sm rounded-lg px-4 py-3 border ${
            importMessage.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {importMessage.text}
        </div>
      )}

      {/* Structured Catalog Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 className="text-base font-bold text-slate-900">
            Stored Iframe Entries ({games.length})
          </h2>
          {games.some((g) => g.isCustom) && (
            <button
              type="button"
              onClick={onResetCatalog}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Remove custom games
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-5">Game</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Iframe Source</th>
                <th className="py-3 px-4">Origin</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {games.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-5 font-semibold text-slate-900 whitespace-nowrap">
                    {g.title}
                  </td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{g.category}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 max-w-[300px] truncate">
                    {g.iframeUrl}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                    {g.isCustom ? 'Custom (browser)' : 'games.json'}
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onPlayGame(g)}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 mr-3 cursor-pointer"
                    >
                      Play
                    </button>
                    {g.isCustom && (
                      <button
                        type="button"
                        onClick={() => onRemoveCustomGame(g.id)}
                        aria-label={`Delete ${g.title}`}
                        className="inline-flex items-center text-slate-400 hover:text-red-600 cursor-pointer align-middle"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Raw JSON Preview */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between gap-4">
          <span className="text-xs font-mono text-slate-300">games.json</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-slate-800 text-slate-100 hover:bg-slate-700 cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {copied ? 'Copied' : 'Copy JSON'}
          </button>
        </div>
        <pre className="p-5 text-xs font-mono text-slate-200 overflow-x-auto max-h-[460px] code-scroll leading-relaxed">
          {formattedJson}
        </pre>
      </div>
    </section>
  );
}
