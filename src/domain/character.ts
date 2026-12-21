/**
 * Domain entities: the shape the app works with, independent of any API.
 * Infrastructure maps external data into these types.
 */
export type CharacterStatus = "Alive" | "Dead" | "unknown";

export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  image: string;
  episodeIds: number[];
}

export interface CharacterFilters {
  name: string;
  status: CharacterStatus | "";
  species: string;
}

export const EMPTY_FILTERS: CharacterFilters = { name: "", status: "", species: "" };
