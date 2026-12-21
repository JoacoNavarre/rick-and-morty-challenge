import type { CharacterFilters } from "@/types/rickAndMorty";

export const queryKeys = {
  characters: (page: number, filters: CharacterFilters) => ["characters", page, filters] as const,
  character: (id: number) => ["character", id] as const,
  episodes: (ids: number[]) => ["episodes", ids] as const,
};
