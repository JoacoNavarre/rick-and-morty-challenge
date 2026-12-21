import type { Character } from "./character";
import type { Episode } from "./episode";

/** Side of the comparison: Character #1 or Character #2. */
export type Slot = 1 | 2;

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

type WithEpisodes = Pick<Character, "episodeIds">;

const uniqueSorted = (ids: number[]) => [...new Set(ids)].sort((a, b) => a - b);

/** Splits two characters' episodes into: only the first, both, only the second. */
export function splitEpisodeIds(first: WithEpisodes, second: WithEpisodes): EpisodeIdGroups {
  const firstIds = uniqueSorted(first.episodeIds);
  const secondIds = uniqueSorted(second.episodeIds);
  const firstSet = new Set(firstIds);
  const secondSet = new Set(secondIds);

  return {
    onlyFirst: firstIds.filter((id) => !secondSet.has(id)),
    shared: firstIds.filter((id) => secondSet.has(id)),
    onlySecond: secondIds.filter((id) => !firstSet.has(id)),
  };
}

export function unionOfIds(groups: EpisodeIdGroups): number[] {
  return uniqueSorted([...groups.onlyFirst, ...groups.shared, ...groups.onlySecond]);
}

/** Maps each id group to the loaded episodes, keeping air order and dropping unknown ids. */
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

export type Selection = Record<Slot, number | null>;

export const EMPTY_SELECTION: Selection = { 1: null, 2: null };

/**
 * Selection rules: picking a character fills its side, picking it again clears
 * it, and a character already on the other side can't be picked.
 */
export function selectIn(selection: Selection, slot: Slot, id: number): Selection {
  const other: Slot = slot === 1 ? 2 : 1;
  if (selection[other] === id) return selection;
  return { ...selection, [slot]: selection[slot] === id ? null : id };
}
