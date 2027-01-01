import type { GameEntry } from '../types/game';

/**
 * Validates that an iframe URL uses a safe protocol (https:, http:, or relative path).
 * Rejects javascript:, data:, vbscript:, etc.
 */
export function sanitizeIframeUrl(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // If the user pasted a full <iframe ...> HTML tag, extract src safely
  const srcMatch = trimmed.match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i);
  const candidate = srcMatch ? srcMatch[1].trim() : trimmed;

  // Allow relative paths pointing to local HTML files
  if (candidate.startsWith('./') || candidate.startsWith('/') || candidate.startsWith('games/')) {
    if (candidate.includes('..') && !candidate.startsWith('./')) {
      return null;
    }
    return candidate.startsWith('games/') ? `./${candidate}` : candidate;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    // Try prepending https:// if user typed a bare domain like example.com
    if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(candidate)) {
      try {
        return new URL(`https://${candidate}`).toString();
      } catch {
        return null;
      }
    }
    return null;
  }
}

export function buildIframeHtml(src: string, title: string): string {
  const safeTitle = title.replace(/"/g, '&quot;');
  const safeSrc = src.replace(/"/g, '&quot;');
  return `<iframe src="${safeSrc}" title="${safeTitle}" loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock" allowfullscreen></iframe>`;
}

export function slugifyId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `game-${Date.now()}`;
}

export function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatCatalogForExport(games: GameEntry[]) {
  return {
    version: '1.0',
    title: 'DeskArcade Game Catalog',
    description:
      'Each game is stored as an iframe entry referencing a standalone HTML/CSS/JS file or embeddable URL.',
    games: games.map(({ isCustom: _ignored, ...rest }) => rest),
  };
}
