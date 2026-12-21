import type { Character, CharacterFilters } from "./character";
import type { Episode } from "./episode";
import type { Page } from "./page";

/**
 * Ports: what the app needs from a data source. The UI depends on these
 * interfaces only; infrastructure provides the implementations.
 */
export interface CharacterRepository {
  getPage(page: number, filters: CharacterFilters, signal?: AbortSignal): Promise<Page<Character>>;
  getById(id: number, signal?: AbortSignal): Promise<Character>;
}

export interface EpisodeRepository {
  getByIds(ids: number[], signal?: AbortSignal): Promise<Episode[]>;
}

export interface Repositories {
  characters: CharacterRepository;
  episodes: EpisodeRepository;
}
