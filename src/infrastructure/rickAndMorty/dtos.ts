/** Raw response shapes of https://rickandmortyapi.com. Only infrastructure uses them. */
export interface CharacterDto {
  id: number;
  name: string;
  status: "Alive" | "Dead" | "unknown";
  species: string;
  type: string;
  gender: string;
  image: string;
  origin: { name: string; url: string };
  location: { name: string; url: string };
  /** Episode URLs, e.g. "https://rickandmortyapi.com/api/episode/1". */
  episode: string[];
  url: string;
  created: string;
}

export interface EpisodeDto {
  id: number;
  name: string;
  air_date: string;
  episode: string;
  characters: string[];
  url: string;
  created: string;
}

export interface PaginatedDto<T> {
  info: { count: number; pages: number; next: string | null; prev: string | null };
  results: T[];
}
