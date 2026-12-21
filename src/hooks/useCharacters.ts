import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCharacter, getCharacters } from "@/lib/api/characters";
import { queryKeys } from "@/lib/api/queryKeys";
import type { CharacterFilters } from "@/types/rickAndMorty";

export function useCharacters(page: number, filters: CharacterFilters) {
  return useQuery({
    queryKey: queryKeys.characters(page, filters),
    queryFn: ({ signal }) => getCharacters(page, filters, signal),
    // Keep the current page on screen while the next one loads: no layout jump.
    placeholderData: keepPreviousData,
  });
}

export function useCharacter(id: number | null) {
  return useQuery({
    queryKey: queryKeys.character(id ?? 0),
    queryFn: ({ signal }) => getCharacter(id as number, signal),
    enabled: id !== null,
  });
}
