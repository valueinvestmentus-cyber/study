import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';
import type { GameEntry } from '../types/game';

interface GameThumbnailProps {
  game: GameEntry;
  className?: string;
}

function ProceduralArtwork({ id, title }: { id: string; title: string }) {
  if (id === 'connect4') {
    return (
      <div className="w-full h-full bg-[#1E3A8A] flex items-center justify-center p-6">
        <div className="grid grid-cols-7 gap-2 w-full max-w-[230px]">
          {[
            0, 0, 0, 0, 0, 0, 0,
            0, 0, 0, 2, 0, 0, 0,
            0, 0, 1, 1, 0, 0, 0,
            0, 2, 2, 1, 1, 0, 0,
            0, 1, 2, 2, 1, 2, 0,
          ].map((val, i) => (
            <span
              key={i}
              className={`aspect-square rounded-full ${
                val === 1
                  ? 'bg-[#EF4444]'
                  : val === 2
                    ? 'bg-[#FACC15]'
                    : 'bg-[#EFF6FF]/90'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  if (id === 'memory') {
    const tiles = [
      { bg: 'bg-white', sym: '◆', color: 'text-blue-600' },
      { bg: 'bg-slate-800', sym: '', color: '' },
      { bg: 'bg-white', sym: '▲', color: 'text-red-600' },
      { bg: 'bg-slate-800', sym: '', color: '' },
      { bg: 'bg-slate-800', sym: '', color: '' },
      { bg: 'bg-blue-100', sym: '●', color: 'text-emerald-600' },
      { bg: 'bg-blue-100', sym: '●', color: 'text-emerald-600' },
      { bg: 'bg-white', sym: '◆', color: 'text-blue-600' },
    ];
    return (
      <div className="w-full h-full bg-[#E2E8F0] flex items-center justify-center p-6">
        <div className="grid grid-cols-4 gap-2.5 w-full max-w-[230px]">
          {tiles.map((t, i) => (
            <div
              key={i}
              className={`aspect-square rounded-lg border border-slate-300/70 flex items-center justify-center text-xl font-bold ${t.bg} ${t.color}`}
            >
              {t.sym}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (id === 'tictactoe') {
    const cells = ['X', '', 'O', '', 'X', '', 'O', '', 'X'];
    return (
      <div className="w-full h-full bg-[#F1F5F9] flex items-center justify-center p-6">
        <div className="grid grid-cols-3 gap-2 w-full max-w-[168px]">
          {cells.map((v, i) => (
            <div
              key={i}
              className={`aspect-square rounded-lg border flex items-center justify-center text-2xl font-extrabold ${
                i === 0 || i === 4 || i === 8
                  ? 'bg-blue-100 border-blue-400 text-blue-700'
                  : 'bg-white border-slate-300'
              } ${v === 'O' ? 'text-red-600' : ''}`}
            >
              {v}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (id === 'flappy') {
    return (
      <div className="w-full h-full bg-gradient-to-b from-[#0C4A6E] to-[#1E3A8A] relative overflow-hidden">
        {/* Pipes */}
        <div className="absolute left-[46%] top-0 w-9 h-[30%] bg-emerald-500 rounded-b-sm" />
        <div className="absolute left-[46%] bottom-6 w-9 h-[34%] bg-emerald-500 rounded-t-sm" />
        <div className="absolute left-[76%] top-0 w-9 h-[44%] bg-emerald-600 rounded-b-sm" />
        <div className="absolute left-[76%] bottom-6 w-9 h-[22%] bg-emerald-600 rounded-t-sm" />
        {/* Glider */}
        <div className="absolute left-[22%] top-[44%] w-7 h-7 rounded-full bg-amber-300 shadow-sm flex items-center justify-end pr-1">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-900 -mt-1.5" />
        </div>
        {/* Ground */}
        <div className="absolute inset-x-0 bottom-0 h-6 bg-slate-900" />
      </div>
    );
  }

  // Fallback for custom iframe games
  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex flex-col items-center justify-center p-6 text-center text-white">
      <Gamepad2 className="w-9 h-9 text-blue-400 mb-2.5" aria-hidden="true" />
      <span className="text-base font-semibold tracking-tight line-clamp-2 max-w-[200px]">
        {title}
      </span>
    </div>
  );
}

export function GameThumbnail({ game, className = '' }: GameThumbnailProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (game.thumbnail && !imgFailed) {
    return (
      <img
        src={game.thumbnail}
        alt={`${game.title} game preview`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return <ProceduralArtwork id={game.id} title={game.title} />;
}
