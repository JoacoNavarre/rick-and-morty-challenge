import { describe, expect, it } from "vitest";
import { makeCharacterDto, makeEpisodeDto } from "@/test/fixtures";
import { episodeIdFromUrl, toCharacter, toEpisode, toPage } from "./mappers";

describe("episodeIdFromUrl", () => {
  it("reads the id at the end of an episode url", () => {
    expect(episodeIdFromUrl("https://rickandmortyapi.com/api/episode/28")).toBe(28);
    expect(episodeIdFromUrl("https://rickandmortyapi.com/api/episode/28/")).toBe(28);
  });

  it("rejects urls without a valid id", () => {
    expect(() => episodeIdFromUrl("https://rickandmortyapi.com/api/episode/")).toThrow();
    expect(() => episodeIdFromUrl("https://rickandmortyapi.com/api/episode/abc")).toThrow();
  });
});

describe("toCharacter", () => {
  it("keeps only what the app uses and turns episode urls into ids", () => {
    const dto = makeCharacterDto({
      id: 1,
      name: "Rick Sanchez",
      species: "Human",
      status: "Alive",
      episode: ["https://rickandmortyapi.com/api/episode/1", "https://rickandmortyapi.com/api/episode/2"],
    });

    expect(toCharacter(dto)).toEqual({
      id: 1,
      name: "Rick Sanchez",
      status: "Alive",
      species: "Human",
      image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
      episodeIds: [1, 2],
    });
  });
});

describe("toEpisode", () => {
  it("renames API fields to the domain's", () => {
    expect(toEpisode(makeEpisodeDto(1))).toEqual({ id: 1, name: "Episode 1", airDate: "December 2, 2013", code: "S01E01" });
  });
});

describe("toPage", () => {
  it("maps results and keeps the totals", () => {
    const page = toPage(
      { info: { count: 826, pages: 42, next: null, prev: null }, results: [makeEpisodeDto(3)] },
      toEpisode,
    );
    expect(page).toEqual({ items: [toEpisode(makeEpisodeDto(3))], totalCount: 826, totalPages: 42 });
  });
});
