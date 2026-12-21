export interface Episode {
  id: number;
  name: string;
  airDate: string;
  /** Season/episode code, e.g. "S01E01". */
  code: string;
}
