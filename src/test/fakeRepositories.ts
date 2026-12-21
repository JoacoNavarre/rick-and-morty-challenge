import { vi } from "vitest";
import type { Character } from "@/domain/character";
import type { Episode } from "@/domain/episode";
import type { Repositories } from "@/domain/repositories";

interface FakeData {
  /** Unfiltered pages, in order. */
  pages: Character[][];
  /** Every character, for lookups by id and for filtering. */
  characters: Character[];
  episodes: Episode[];
}

/**
 * In-memory repositories with spies, injected instead of the REST ones.
 * Filters match partially and case-insensitively, like the real API.
 */
export function createFakeRepositories({ pages, characters, episodes }: FakeData) {
  const repositories = {
    characters: {
      getPage: vi.fn(async (page: number, filters: { name: string; status: string; species: string }) => {
        const hasFilters = Boolean(filters.name.trim() || filters.status || filters.species);
        if (!hasFilters) {
          const items = pages[page - 1] ?? [];
          return { items, totalCount: pages.flat().length, totalPages: pages.length };
        }
        const includes = (value: string, query: string) => value.toLowerCase().includes(query.trim().toLowerCase());
        const items = characters.filter(
          (c) =>
            includes(c.name, filters.name) &&
            (!filters.status || c.status === filters.status) &&
            includes(c.species, filters.species),
        );
        return { items, totalCount: items.length, totalPages: items.length ? 1 : 0 };
      }),
      getById: vi.fn(async (id: number) => {
        const character = characters.find((c) => c.id === id);
        if (!character) throw new Error(`Character ${id} not found`);
        return character;
      }),
    },
    episodes: {
      getByIds: vi.fn(async (ids: number[]) => episodes.filter((episode) => ids.includes(episode.id))),
    },
  } satisfies Repositories;

  return repositories;
}
