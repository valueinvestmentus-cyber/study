import { useEffect, useMemo, useState } from 'react';
import { Menu, Plus, Search, X } from 'lucide-react';
import type { AppView, GameEntry, GamesCatalog } from './types/game';
import type { WebtoonEntry, WebtoonsCatalog } from './types/webtoon';
import { GameCard } from './components/GameCard';
import { GamePlayer } from './components/GamePlayer';
import { SearchPage } from './components/SearchPage';
import { JsonLibraryPage } from './components/JsonLibraryPage';
import { WebtoonsPage } from './components/WebtoonsPage';
import { AddGameModal } from './components/AddGameModal';
import { GameThumbnail } from './components/GameThumbnail';

const STORAGE_CUSTOM = 'deskarcade_custom_games_v1';
const STORAGE_FAVORITES = 'deskarcade_favorites_v1';
const STORAGE_RECENT = 'deskarcade_recent_v1';
const STORAGE_WEBTOON_BOOKMARKS = 'deskarcade_webtoon_bookmarks_v1';

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'games', label: 'Games' },
  { id: 'webtoons', label: 'Webtoons' },
  { id: 'search', label: 'Search' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'json', label: 'JSON Library' },
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('games');
  const [catalogGames, setCatalogGames] = useState<GameEntry[]>([]);
  const [customGames, setCustomGames] = useState<GameEntry[]>(() =>
    readStorage<GameEntry[]>(STORAGE_CUSTOM, [])
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_FAVORITES, [])
  );
  const [recentIds, setRecentIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_RECENT, [])
  );
  const [webtoons, setWebtoons] = useState<WebtoonEntry[]>([]);
  const [webtoonsLoading, setWebtoonsLoading] = useState(true);
  const [webtoonBookmarks, setWebtoonBookmarks] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_WEBTOON_BOOKMARKS, [])
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeGame, setActiveGame] = useState<GameEntry | null>(null);
  const [category, setCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('./games.json')
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load games.json');
        return res.json() as Promise<GamesCatalog>;
      })
      .then((data) => {
        if (!cancelled) {
          setCatalogGames(Array.isArray(data.games) ? data.games : []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Could not load games.json. Make sure public/games.json exists.');
          setLoading(false);
        }
      });

    fetch('./webtoons.json')
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load webtoons.json');
        return res.json() as Promise<WebtoonsCatalog>;
      })
      .then((data) => {
        if (!cancelled) {
          setWebtoons(Array.isArray(data.webtoons) ? data.webtoons : []);
          setWebtoonsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setWebtoonsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WEBTOON_BOOKMARKS, JSON.stringify(webtoonBookmarks));
    } catch {}
  }, [webtoonBookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM, JSON.stringify(customGames));
    } catch {}
  }, [customGames]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAVORITES, JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RECENT, JSON.stringify(recentIds));
    } catch {}
  }, [recentIds]);

  const allGames = useMemo(() => {
    return [...catalogGames, ...customGames];
  }, [catalogGames, customGames]);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    allGames.forEach((g) => unique.add(g.category));
    return ['All', ...Array.from(unique)];
  }, [allGames]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allGames.filter((g) => {
      const catMatch = category === 'All' || g.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q)
      );
    });
  }, [allGames, category, searchQuery]);

  const favoriteGames = useMemo(
    () => allGames.filter((g) => favorites.includes(g.id)),
    [allGames, favorites]
  );

  const recentGames = useMemo(
    () =>
      recentIds
        .map((id) => allGames.find((g) => g.id === id))
        .filter((g): g is GameEntry => Boolean(g))
        .slice(0, 3),
    [allGames, recentIds]
  );

  const featuredGame = allGames[0] || null;

  function handleNavigate(nextView: AppView) {
    setView(nextView);
    setActiveGame(null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  function handlePlayGame(game: GameEntry) {
    setActiveGame(game);
    setRecentIds((prev) => [game.id, ...prev.filter((id) => id !== game.id)].slice(0, 6));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  function handleToggleFavorite(gameId: string) {
    setFavorites((prev) =>
      prev.includes(gameId) ? prev.filter((id) => id !== gameId) : [...prev, gameId]
    );
  }

  function handleToggleWebtoonBookmark(id: string) {
    setWebtoonBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleAddGame(game: GameEntry) {
    setCustomGames((prev) => [...prev, game]);
  }

  function handleRemoveCustomGame(gameId: string) {
    setCustomGames((prev) => prev.filter((g) => g.id !== gameId));
    setFavorites((prev) => prev.filter((id) => id !== gameId));
    setRecentIds((prev) => prev.filter((id) => id !== gameId));
    if (activeGame?.id === gameId) setActiveGame(null);
  }

  function handleImportGames(imported: GameEntry[]) {
    const builtInIds = new Set(catalogGames.map((g) => g.id));
    const additions = imported.filter((g) => !builtInIds.has(g.id));
    setCustomGames((prev) => {
      const merged = [...prev];
      for (const item of additions) {
        const idx = merged.findIndex((x) => x.id === item.id);
        if (idx >= 0) merged[idx] = item;
        else merged.push(item);
      }
      return merged;
    });
  }

  function handleResetCatalog() {
    setCustomGames([]);
    if (activeGame?.isCustom) setActiveGame(null);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-slate-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('games')}
            className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            DeskArcade
          </button>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = !activeGame && view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-blue-600 border-blue-600 font-semibold'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Game
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="md:hidden w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-slate-200 bg-white px-4 py-2 flex items-center gap-2 overflow-x-auto"
            aria-label="Mobile navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = !activeGame && view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeGame ? (
          <GamePlayer
            game={activeGame}
            isFavorite={favorites.includes(activeGame.id)}
            onBack={() => setActiveGame(null)}
            onToggleFavorite={handleToggleFavorite}
          />
        ) : view === 'webtoons' ? (
          <WebtoonsPage
            webtoons={webtoons}
            bookmarks={webtoonBookmarks}
            loading={webtoonsLoading}
            onToggleBookmark={handleToggleWebtoonBookmark}
          />
        ) : view === 'search' ? (
          <SearchPage
            games={allGames}
            webtoons={webtoons}
            favorites={favorites}
            onPlayGame={handlePlayGame}
            onToggleFavorite={handleToggleFavorite}
          />
        ) : view === 'favorites' ? (
          <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Favorites
              </h1>
              <p className="mt-2 text-base text-slate-600 tabular-nums">
                {favoriteGames.length}{' '}
                {favoriteGames.length === 1 ? 'saved game' : 'saved games'} stored in this browser.
              </p>
            </div>

            {favoriteGames.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {favoriteGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    isFavorite
                    onPlay={handlePlayGame}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-xl">
                <h2 className="text-lg font-bold text-slate-900">No favorites yet</h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Click the star on any game card to pin it here for quick access.
                </p>
                <button
                  type="button"
                  onClick={() => handleNavigate('games')}
                  className="mt-5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer"
                >
                  Browse Games
                </button>
              </div>
            )}
          </section>
        ) : view === 'json' ? (
          <JsonLibraryPage
            games={allGames}
            onPlayGame={handlePlayGame}
            onRemoveCustomGame={handleRemoveCustomGame}
            onImportGames={handleImportGames}
            onResetCatalog={handleResetCatalog}
          />
        ) : (
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
            {/* Hero Section: Clean balanced 2-column split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.08] [text-wrap:balance]">
                  Classic HTML games loaded from one JSON file
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Every game runs locally inside an iframe using pure HTML, CSS, and JavaScript — no external game servers required. Search titles or open embeddable pages anytime.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {featuredGame && (
                    <button
                      type="button"
                      onClick={() => handlePlayGame(featuredGame)}
                      className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Play {featuredGame.title}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleNavigate('search')}
                    className="px-5 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Open Search Viewer
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 pt-1 tabular-nums">
                  <span>{allGames.length} playable games</span>
                  <span aria-hidden="true">·</span>
                  <span>Stored in games.json</span>
                  <span aria-hidden="true">·</span>
                  <span>Offline-ready HTML &amp; JS</span>
                </div>
              </div>

              {featuredGame && (
                <div className="lg:col-span-5">
                  <button
                    type="button"
                    onClick={() => handlePlayGame(featuredGame)}
                    className="w-full h-full min-h-[240px] rounded-xl overflow-hidden border border-slate-200 bg-slate-900 relative group text-left cursor-pointer"
                  >
                    <GameThumbnail
                      game={featuredGame}
                      className="transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-5">
                      <div className="text-xs font-medium text-slate-200">
                        Featured game · {featuredGame.category}
                      </div>
                      <div className="text-xl font-bold text-white mt-0.5">
                        {featuredGame.title}
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </section>

            {/* Recently Played Row (only shown when user has played games) */}
            {recentGames.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900">Recently Played</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {recentGames.map((game) => (
                    <button
                      key={game.id}
                      type="button"
                      onClick={() => handlePlayGame(game)}
                      className="flex items-center gap-3.5 p-3 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition-colors text-left cursor-pointer"
                    >
                      <div className="w-16 h-12 rounded-lg overflow-hidden shrink-0 bg-slate-900">
                        <GameThumbnail game={game} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">
                          {game.title}
                        </div>
                        <div className="text-xs text-slate-500">{game.category}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Games Catalog Section */}
            <section className="space-y-5" aria-labelledby="catalog-heading">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 id="catalog-heading" className="text-2xl font-bold tracking-tight text-slate-900">
                    All Games
                  </h2>
                  <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
                    Showing {filteredGames.length} of {allGames.length} games
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  {/* Category Segmented Filter Buttons */}
                  <div
                    className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto"
                    role="tablist"
                    aria-label="Filter games by category"
                  >
                    {categories.map((cat) => {
                      const active = category === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setCategory(cat)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  {/* Quick Inline Search */}
                  <div className="relative w-full sm:w-56">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter games..."
                      aria-label="Filter games"
                      className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
                    >
                      <div className="aspect-[4/3] bg-slate-200" />
                      <div className="p-4 space-y-2.5">
                        <div className="h-4 bg-slate-200 rounded w-1/2" />
                        <div className="h-3 bg-slate-100 rounded w-full" />
                        <div className="h-3 bg-slate-100 rounded w-2/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : loadError ? (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-6 text-sm">
                  {loadError}
                </div>
              ) : filteredGames.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredGames.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      isFavorite={favorites.includes(game.id)}
                      onPlay={handlePlayGame}
                      onToggleFavorite={handleToggleFavorite}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                  <p className="text-base font-semibold text-slate-900">
                    No games found in this view
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('All');
                      setSearchQuery('');
                    }}
                    className="mt-4 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <span>DeskArcade · Standalone HTML, CSS &amp; JavaScript games stored in games.json</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('games')}
              className="hover:text-slate-900 cursor-pointer whitespace-nowrap"
            >
              Games
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('webtoons')}
              className="hover:text-slate-900 cursor-pointer whitespace-nowrap"
            >
              Webtoons
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('search')}
              className="hover:text-slate-900 cursor-pointer whitespace-nowrap"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('json')}
              className="hover:text-slate-900 cursor-pointer whitespace-nowrap"
            >
              JSON Library
            </button>
          </div>
        </div>
      </footer>

      {showAddModal && (
        <AddGameModal
          existingIds={allGames.map((g) => g.id)}
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddGame}
        />
      )}
    </div>
  );
}
