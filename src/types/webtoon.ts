export interface WebtoonEntry {
  id: string;
  titleId: string;
  title: string;
  koreanTitle: string;
  author: string;
  genre: string;
  status: string;
  description: string;
  accent: string;
  naverUrl: string;
  iframeHtml: string;
}

export interface WebtoonsCatalog {
  version: string;
  source: string;
  description: string;
  webtoons: WebtoonEntry[];
}
