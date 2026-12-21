import { describe, expect, it } from "vitest";
import { makeCharacter, makeEpisode } from "@/test/fixtures";
import { EMPTY_SELECTION, resolveEpisodeGroups, selectIn, splitEpisodeIds, unionOfIds } from "./comparison";

const withEpisodes = (episodeIds: number[]) => makeCharacter({ id: 1, episodeIds });

describe("splitEpisodeIds", () => {
  it("splits episodes into only-first, shared and only-second", () => {
    expect(splitEpisodeIds(withEpisodes([1, 2, 3, 4]), withEpisodes([2, 3, 5]))).toEqual({
      onlyFirst: [1, 4],
      shared: [2, 3],
      onlySecond: [5],
    });
  });

  it("returns no shared episodes when they never meet", () => {
    expect(splitEpisodeIds(withEpisodes([1]), withEpisodes([2])).shared).toEqual([]);
  });

  it("handles a character with no episodes", () => {
    expect(splitEpisodeIds(withEpisodes([]), withEpisodes([7]))).toEqual({ onlyFirst: [], shared: [], onlySecond: [7] });
  });

  it("ignores duplicates and sorts by id", () => {
    expect(splitEpisodeIds(withEpisodes([3, 1, 3]), withEpisodes([]))).toEqual({
      onlyFirst: [1, 3],
      shared: [],
      onlySecond: [],
    });
  });

  it("keeps every episode exactly once across the three groups", () => {
    expect(unionOfIds(splitEpisodeIds(withEpisodes([5, 1, 9]), withEpisodes([9, 2, 1])))).toEqual([1, 2, 5, 9]);
  });
});

describe("resolveEpisodeGroups", () => {
  it("maps ids to episodes and skips ids that were not loaded", () => {
    const groups = { onlyFirst: [1, 4], shared: [2], onlySecond: [99] };
    const result = resolveEpisodeGroups(groups, [makeEpisode(4), makeEpisode(1), makeEpisode(2)]);

    expect(result.onlyFirst.map((e) => e.id)).toEqual([1, 4]);
    expect(result.shared.map((e) => e.id)).toEqual([2]);
    expect(result.onlySecond).toEqual([]);
  });
});

describe("selectIn", () => {
  it("selects a character in the given slot", () => {
    expect(selectIn(EMPTY_SELECTION, 1, 5)).toEqual({ 1: 5, 2: null });
  });

  it("replaces the previous pick in that slot", () => {
    expect(selectIn({ 1: 5, 2: 7 }, 2, 9)).toEqual({ 1: 5, 2: 9 });
  });

  it("deselects when the same character is picked again", () => {
    expect(selectIn({ 1: 5, 2: 7 }, 1, 5)).toEqual({ 1: null, 2: 7 });
  });

  it("ignores a character already picked on the other side", () => {
    const selection = { 1: 5, 2: 7 };
    expect(selectIn(selection, 2, 5)).toBe(selection);
  });
});
