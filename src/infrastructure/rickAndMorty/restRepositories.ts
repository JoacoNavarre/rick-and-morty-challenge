import type { Character, CharacterFilters } from "@/domain/character";
import type { Episode } from "@/domain/episode";
import { emptyPage, type Page } from "@/domain/page";
import type { CharacterRepository, EpisodeRepository, Repositories } from "@/domain/repositories";
import { ApiError, fetchJson } from "@/infrastructure/http/httpClient";
import type { CharacterDto, EpisodeDto, PaginatedDto } from "./dtos";
import { toCharacter, toEpisode, toPage } from "./mappers";

export const restCharacterRepository: CharacterRepository = {
  async getPage(page: number, filters: CharacterFilters, signal?: AbortSignal): Promise<Page<Character>> {
    const params = new URLSearchParams({ page: String(page) });
    const name = filters.name.trim();
    if (name) params.set("name", name);
    if (filters.status) params.set("status", filters.status);
    if (filters.species) params.set("species", filters.species);

    try {
      const dto = await fetchJson<PaginatedDto<CharacterDto>>(`/character/?${params}`, { signal });
      return toPage(dto, toCharacter);
    } catch (error) {
      // The API answers 404 when a filter has no matches: that is an empty result, not a failure.
      if (error instanceof ApiError && error.status === 404) return emptyPage();
      throw error;
    }
  },

  async getById(id: number, signal?: AbortSignal): Promise<Character> {
    return toCharacter(await fetchJson<CharacterDto>(`/character/${id}`, { signal }));
  },
};

export const restEpisodeRepository: EpisodeRepository = {
  /** Loads many episodes in a single request (`/episode/[1,2,3]`). */
  async getByIds(ids: number[], signal?: AbortSignal): Promise<Episode[]> {
    if (ids.length === 0) return [];
    const data = await fetchJson<EpisodeDto[] | EpisodeDto>(`/episode/[${ids.join(",")}]`, { signal });
    return (Array.isArray(data) ? data : [data]).map(toEpisode);
  },
};

export const restRepositories: Repositories = {
  characters: restCharacterRepository,
  episodes: restEpisodeRepository,
};
