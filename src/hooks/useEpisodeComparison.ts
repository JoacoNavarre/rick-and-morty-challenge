import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getEpisodesByIds } from "@/lib/api/episodes";
import { queryKeys } from "@/lib/api/queryKeys";
import { resolveEpisodeGroups, splitEpisodeIds, unionOfIds } from "@/lib/episodes/compareEpisodes";
import type { Character } from "@/types/rickAndMorty";

/** Loads every episode of both characters in one request and groups them. */
export function useEpisodeComparison(first?: Character, second?: Character) {
  const idGroups = useMemo(
    () => (first && second ? splitEpisodeIds(first, second) : null),
    [first, second],
  );
  const ids = useMemo(() => (idGroups ? unionOfIds(idGroups) : []), [idGroups]);

  const query = useQuery({
    queryKey: queryKeys.episodes(ids),
    queryFn: ({ signal }) => getEpisodesByIds(ids, signal),
    enabled: idGroups !== null,
    staleTime: Infinity, // episodes never change
  });

  const groups = useMemo(
    () => (idGroups && query.data ? resolveEpisodeGroups(idGroups, query.data) : null),
    [idGroups, query.data],
  );

  return { ...query, groups, isReady: idGroups !== null };
}
