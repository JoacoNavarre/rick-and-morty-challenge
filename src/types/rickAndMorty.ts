export type CharacterStatus = "Alive" | "Dead" | "unknown";

export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  type: string;
  gender: string;
  image: string;
  origin: { name: string; url: string };
  location: { name: string; url: string };
  episode: string[];
}

export interface Episode {
  id: number;
  name: string;
  air_date: string;
  /** Season/episode code, e.g. "S01E01". */
  episode: string;
}

export interface PageInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface Paginated<T> {
  info: PageInfo;
  results: T[];
}

export interface CharacterFilters {
  name?: string;
  status?: CharacterStatus | "";
  species?: string;
}

export type Slot = 1 | 2;
