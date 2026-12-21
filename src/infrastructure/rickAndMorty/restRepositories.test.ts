import { describe, expect, it, vi } from "vitest";
import { EMPTY_FILTERS } from "@/domain/character";
import { ApiError } from "@/infrastructure/http/httpClient";
import { jsonResponse } from "@/test/render";
import { makeCharacterDto, makeEpisodeDto } from "@/test/fixtures";
import { restCharacterRepository, restEpisodeRepository } from "./restRepositories";

function mockFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const requestedUrl = (fetchMock: ReturnType<typeof vi.fn>, call = 0) => new URL(fetchMock.mock.calls[call][0] as string);
const pageDto = (results: unknown[], pages = 1) => ({ info: { count: results.length, pages, next: null, prev: null }, results });

describe("restCharacterRepository.getPage", () => {
  it("requests the given page and maps it to the domain", async () => {
    const fetchMock = mockFetch(jsonResponse(pageDto([makeCharacterDto({ id: 1, name: "Rick Sanchez" })], 42)));
    const page = await restCharacterRepository.getPage(3, EMPTY_FILTERS);

    expect(requestedUrl(fetchMock).searchParams.get("page")).toBe("3");
    expect(page.totalPages).toBe(42);
    expect(page.items[0]).toMatchObject({ id: 1, name: "Rick Sanchez", episodeIds: [] });
  });

  it("sends trimmed name, status and species filters, and leaves out empty ones", async () => {
    const fetchMock = mockFetch(jsonResponse(pageDto([])));
    await restCharacterRepository.getPage(1, { name: "  rick ", status: "Dead", species: "Mythological Creature" });
    const url = requestedUrl(fetchMock);
    expect(url.searchParams.get("name")).toBe("rick");
    expect(url.searchParams.get("status")).toBe("Dead");
    expect(url.searchParams.get("species")).toBe("Mythological Creature");

    fetchMock.mockResolvedValue(jsonResponse(pageDto([])));
    await restCharacterRepository.getPage(1, { name: "   ", status: "", species: "" });
    const second = requestedUrl(fetchMock, 1);
    expect([...second.searchParams.keys()]).toEqual(["page"]);
  });

  it("treats the API's 404 (no matches) as an empty page", async () => {
    mockFetch(jsonResponse({ error: "There is nothing here" }, 404));
    await expect(restCharacterRepository.getPage(1, { ...EMPTY_FILTERS, name: "nobody" })).resolves.toEqual({
      items: [],
      totalCount: 0,
      totalPages: 0,
    });
  });

  it("throws an ApiError on server errors", async () => {
    mockFetch(jsonResponse({}, 500));
    await expect(restCharacterRepository.getPage(1, EMPTY_FILTERS)).rejects.toBeInstanceOf(ApiError);
  });
});

describe("restCharacterRepository.getById", () => {
  it("fetches one character by id", async () => {
    const fetchMock = mockFetch(jsonResponse(makeCharacterDto({ id: 7 })));
    await expect(restCharacterRepository.getById(7)).resolves.toMatchObject({ id: 7 });
    expect(requestedUrl(fetchMock).pathname).toBe("/api/character/7");
  });
});

describe("restEpisodeRepository.getByIds", () => {
  it("fetches all episodes in a single request", async () => {
    const fetchMock = mockFetch(jsonResponse([makeEpisodeDto(1), makeEpisodeDto(2)]));
    const episodes = await restEpisodeRepository.getByIds([1, 2]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("https://rickandmortyapi.com/api/episode/[1,2]");
    expect(episodes.map((e) => e.code)).toEqual(["S01E01", "S01E02"]);
  });

  it("normalises a single object response to an array", async () => {
    mockFetch(jsonResponse(makeEpisodeDto(7)));
    await expect(restEpisodeRepository.getByIds([7])).resolves.toHaveLength(1);
  });

  it("does not call the API without ids", async () => {
    const fetchMock = mockFetch(jsonResponse([]));
    await expect(restEpisodeRepository.getByIds([])).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
