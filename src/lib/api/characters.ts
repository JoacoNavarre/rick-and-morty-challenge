import type { Character, CharacterFilters, Paginated } from "@/types/rickAndMorty";
import { ApiError, fetchJson } from "./client";

const EMPTY_PAGE: Paginated<Character> = {
  info: { count: 0, pages: 0, next: null, prev: null },
  results: [],
};

export async function getCharacters(
  page: number,
  filters: CharacterFilters = {},
  signal?: AbortSignal,
): Promise<Paginated<Character>> {
  const params = new URLSearchParams({ page: String(page) });
  const name = filters.name?.trim();
  if (name) params.set("name", name);
  if (filters.status) params.set("status", filters.status);
  if (filters.species) params.set("species", filters.species);

  try {
    return await fetchJson<Paginated<Character>>(`/character/?${params}`, { signal });
  } catch (error) {
    // The API answers 404 when a filter has no matches: that is an empty result, not a failure.
    if (error instanceof ApiError && error.status === 404) return EMPTY_PAGE;
    throw error;
  }
}

export function getCharacter(id: number, signal?: AbortSignal): Promise<Character> {
  return fetchJson<Character>(`/character/${id}`, { signal });
}
