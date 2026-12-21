import { describe, expect, it } from "vitest";
import { makeCharacter, makeEpisode } from "@/test/fixtures";
import {
  getEpisodeIdFromUrl,
  getEpisodeIds,
  resolveEpisodeGroups,
  splitEpisodeIds,
  unionOfIds,
} from "./compareEpisodes";

describe("getEpisodeIdFromUrl", () => {
  it("reads the id at the end of an episode url", () => {
    expect(getEpisodeIdFromUrl("https://rickandmortyapi.com/api/episode/28")).toBe(28);
    expect(getEpisodeIdFromUrl("https://rickandmortyapi.com/api/episode/28/")).toBe(28);
  });

  it("rejects urls without a valid id", () => {
    expect(() => getEpisodeIdFromUrl("https://rickandmortyapi.com/api/episode/")).toThrow();
    expect(() => getEpisodeIdFromUrl("https://rickandmortyapi.com/api/episode/abc")).toThrow();
  });
});

describe("getEpisodeIds", () => {
  it("returns sorted, unique ids", () => {
    const character = makeCharacter({ id: 1, episodeIds: [3, 1, 3, 2] });
    expect(getEpisodeIds(character)).toEqual([1, 2, 3]);
  });
});

describe("splitEpisodeIds", () => {
  it("splits episodes into only-first, shared and only-second", () => {
    const first = makeCharacter({ id: 1, episodeIds: [1, 2, 3, 4] });
    const second = makeCharacter({ id: 2, episodeIds: [2, 3, 5] });

    expect(splitEpisodeIds(first, second)).toEqual({
      onlyFirst: [1, 4],
      shared: [2, 3],
      onlySecond: [5],
    });
  });

  it("returns no shared episodes when they never meet", () => {
    const groups = splitEpisodeIds(
      makeCharacter({ id: 1, episodeIds: [1] }),
      makeCharacter({ id: 2, episodeIds: [2] }),
    );
    expect(groups.shared).toEqual([]);
  });

  it("handles a character with no episodes", () => {
    const groups = splitEpisodeIds(makeCharacter({ id: 1, episodeIds: [] }), makeCharacter({ id: 2, episodeIds: [7] }));
    expect(groups).toEqual({ onlyFirst: [], shared: [], onlySecond: [7] });
  });

  it("keeps every episode exactly once across the three groups", () => {
    const groups = splitEpisodeIds(
      makeCharacter({ id: 1, episodeIds: [5, 1, 9] }),
      makeCharacter({ id: 2, episodeIds: [9, 2, 1] }),
    );
    expect(unionOfIds(groups)).toEqual([1, 2, 5, 9]);
  });
});

describe("resolveEpisodeGroups", () => {
  it("maps ids to episodes and skips ids that were not returned", () => {
    const groups = { onlyFirst: [1, 4], shared: [2], onlySecond: [99] };
    const result = resolveEpisodeGroups(groups, [makeEpisode(4), makeEpisode(1), makeEpisode(2)]);

    expect(result.onlyFirst.map((e) => e.id)).toEqual([1, 4]);
    expect(result.shared.map((e) => e.id)).toEqual([2]);
    expect(result.onlySecond).toEqual([]);
  });
});
