import type { Episode } from "@/types/rickAndMorty";
import { fetchJson } from "./client";

/** Fetches many episodes in a single request (`/episode/[1,2,3]`). */
export async function getEpisodesByIds(ids: number[], signal?: AbortSignal): Promise<Episode[]> {
  if (ids.length === 0) return [];
  const data = await fetchJson<Episode[] | Episode>(`/episode/[${ids.join(",")}]`, { signal });
  return Array.isArray(data) ? data : [data];
}
