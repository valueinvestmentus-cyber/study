export type GameCategory = 'Arcade' | 'Puzzle' | 'Strategy' | 'Classic' | 'Custom';

export interface GameEntry {
  id: string;
  title: string;
  category: string;
  description: string;
  controls: string;
  players: string;
  featured?: boolean;
  thumbnail?: string;
  iframeUrl: string;
  iframeHtml: string;
  isCustom?: boolean;
}

export interface GamesCatalog {
  version: string;
  title: string;
  description: string;
  games: GameEntry[];
}

export type AppView = 'games' | 'webtoons' | 'search' | 'favorites' | 'json';
