import type { Character, Episode } from "@/types/rickAndMorty";

export interface EpisodeIdGroups {
  onlyFirst: number[];
  shared: number[];
  onlySecond: number[];
}

export interface EpisodeGroups {
  onlyFirst: Episode[];
  shared: Episode[];
  onlySecond: Episode[];
}

/** "https://rickandmortyapi.com/api/episode/28" -> 28 */
export function getEpisodeIdFromUrl(url: string): number {
  const id = Number(url.split("/").filter(Boolean).pop());
  if (!Number.isInteger(id) || id <= 0) throw new Error(`Invalid episode url: ${url}`);
  return id;
}

export function getEpisodeIds(character: Pick<Character, "episode">): number[] {
  return [...new Set(character.episode.map(getEpisodeIdFromUrl))].sort((a, b) => a - b);
}

/** Splits two characters' episodes into: only the first, both, only the second. */
export function splitEpisodeIds(
  first: Pick<Character, "episode">,
  second: Pick<Character, "episode">,
): EpisodeIdGroups {
  const firstIds = getEpisodeIds(first);
  const secondIds = getEpisodeIds(second);
  const secondSet = new Set(secondIds);
  const firstSet = new Set(firstIds);

  return {
    onlyFirst: firstIds.filter((id) => !secondSet.has(id)),
    shared: firstIds.filter((id) => secondSet.has(id)),
    onlySecond: secondIds.filter((id) => !firstSet.has(id)),
  };
}

export function unionOfIds(groups: EpisodeIdGroups): number[] {
  return [...groups.onlyFirst, ...groups.shared, ...groups.onlySecond].sort((a, b) => a - b);
}

/** Maps each id group to the fetched episodes, keeping air order and dropping unknown ids. */
export function resolveEpisodeGroups(groups: EpisodeIdGroups, episodes: Episode[]): EpisodeGroups {
  const byId = new Map(episodes.map((episode) => [episode.id, episode]));
  const resolve = (ids: number[]) =>
    ids.map((id) => byId.get(id)).filter((episode): episode is Episode => episode !== undefined);

  return {
    onlyFirst: resolve(groups.onlyFirst),
    shared: resolve(groups.shared),
    onlySecond: resolve(groups.onlySecond),
  };
}
