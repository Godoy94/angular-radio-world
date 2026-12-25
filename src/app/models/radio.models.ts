export interface RadioBrowserApiStation {
  stationuuid: string;
  name: string;
  url: string;
  url_resolved: string;
  homepage: string;
  favicon: string;
  tags: string;
  country: string;
  countrycode: string;
  state: string;
  language: string;
  votes: number;
  codec: string;
  bitrate: number;
  clickcount: number;
}

export interface RadioStation {
  id: string;
  name: string;
  streamUrl: string;
  homepage: string;
  favicon: string;
  tags: string[];
  country: string;
  countryCode: string;
  state: string;
  language: string;
  codec: string;
  bitrate: number;
  votes: number;
  clickCount: number;
}

export interface CountryOption {
  code: string;
  label: string;
  flag: string;
}

export interface GenreChip {
  id: string;
  label: string;
  tag: string;
}

export interface RadioSearchParams {
  countryCode: string;
  tag: string;
  query: string;
  limit?: number;
}

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export const COUNTRIES: CountryOption[] = [
  { code: 'BR', label: 'Brasil', flag: '🇧🇷' },
  { code: 'US', label: 'EUA', flag: '🇺🇸' },
  { code: 'GB', label: 'Reino Unido', flag: '🇬🇧' },
  { code: 'PT', label: 'Portugal', flag: '🇵🇹' },
  { code: 'JP', label: 'Japão', flag: '🇯🇵' },
  { code: 'AR', label: 'Argentina', flag: '🇦🇷' },
  { code: 'ALL', label: 'Mundo', flag: '🌍' },
];

export const GENRES: GenreChip[] = [
  { id: 'all', label: 'Todos', tag: '' },
  { id: 'mpb', label: 'MPB', tag: 'mpb' },
  { id: 'rock', label: 'Rock', tag: 'rock' },
  { id: 'jazz', label: 'Jazz', tag: 'jazz' },
  { id: 'lofi', label: 'Lo-Fi', tag: 'lofi' },
  { id: 'pop', label: 'Pop', tag: 'pop' },
  { id: 'news', label: 'Notícias', tag: 'news' },
];
