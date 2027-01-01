import { Star } from 'lucide-react';
import type { GameEntry } from '../types/game';
import { GameThumbnail } from './GameThumbnail';

interface GameCardProps {
  game: GameEntry;
  isFavorite: boolean;
  onPlay: (game: GameEntry) => void;
  onToggleFavorite: (gameId: string) => void;
}

export function GameCard({
  game,
  isFavorite,
  onPlay,
  onToggleFavorite,
}: GameCardProps) {
  return (
    <article className="group bg-white border border-slate-200/90 rounded-xl overflow-hidden flex flex-col transition-transform duration-150 ease-out hover:-translate-y-0.5 hover:border-slate-300">
      <button
        type="button"
        onClick={() => onPlay(game)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900 text-left cursor-pointer focus-visible:outline-offset-[-2px]"
        aria-label={`Play ${game.title}`}
      >
        <GameThumbnail
          game={game}
          className="transition-transform duration-200 ease-out group-hover:scale-[1.03]"
        />
      </button>

      <div className="p-4 flex flex-col flex-1 gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onPlay(game)}
              className="text-base font-bold text-slate-900 hover:text-blue-600 transition-colors text-left cursor-pointer truncate block max-w-full"
            >
              {game.title}
            </button>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
              <span>{game.category}</span>
              <span aria-hidden="true">·</span>
              <span>{game.players}</span>
              {game.isCustom && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Custom</span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(game.id)}
            aria-label={isFavorite ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
            aria-pressed={isFavorite}
            className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              isFavorite
                ? 'text-amber-500 bg-amber-50 hover:bg-amber-100'
                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Star className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
          {game.description}
        </p>

        <div className="mt-auto pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
          <span className="text-xs text-slate-500 truncate">{game.controls}</span>
          <button
            type="button"
            onClick={() => onPlay(game)}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Play now
          </button>
        </div>
      </div>
    </article>
  );
}
