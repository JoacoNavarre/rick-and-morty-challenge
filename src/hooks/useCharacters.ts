import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { CharacterFilters } from "@/domain/character";
import { queryKeys } from "./queryKeys";
import { useRepositories } from "./useRepositories";

export function useCharacters(page: number, filters: CharacterFilters) {
  const { characters } = useRepositories();
  return useQuery({
    queryKey: queryKeys.characters(page, filters),
    queryFn: ({ signal }) => characters.getPage(page, filters, signal),
    // Keep the current page on screen while the next one loads: no layout jump.
    placeholderData: keepPreviousData,
  });
}

export function useCharacter(id: number | null) {
  const { characters } = useRepositories();
  return useQuery({
    queryKey: queryKeys.character(id ?? 0),
    queryFn: ({ signal }) => characters.getById(id as number, signal),
    enabled: id !== null,
  });
}
