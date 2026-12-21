import { describe, expect, it, vi } from "vitest";
import { jsonResponse } from "@/test/render";
import { makeEpisode, makePage, rick } from "@/test/fixtures";
import { getCharacter, getCharacters } from "./characters";
import { getEpisodesByIds } from "./episodes";
import { ApiError } from "./client";

function mockFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const requestedUrl = (fetchMock: ReturnType<typeof vi.fn>) => new URL(fetchMock.mock.calls[0][0] as string);

describe("getCharacters", () => {
  it("requests the given page", async () => {
    const fetchMock = mockFetch(jsonResponse(makePage([rick])));
    const page = await getCharacters(3);

    expect(requestedUrl(fetchMock).searchParams.get("page")).toBe("3");
    expect(page.results).toEqual([rick]);
  });

  it("sends trimmed name, status and species filters, and leaves out empty ones", async () => {
    const fetchMock = mockFetch(jsonResponse(makePage([])));
    await getCharacters(1, { name: "  rick ", status: "Dead", species: "Mythological Creature" });
    const url = requestedUrl(fetchMock);
    expect(url.searchParams.get("name")).toBe("rick");
    expect(url.searchParams.get("status")).toBe("Dead");
    expect(url.searchParams.get("species")).toBe("Mythological Creature");

    fetchMock.mockResolvedValue(jsonResponse(makePage([])));
    await getCharacters(1, { name: "   ", status: "", species: "" });
    const second = new URL(fetchMock.mock.calls[1][0] as string);
    expect(second.searchParams.has("name")).toBe(false);
    expect(second.searchParams.has("status")).toBe(false);
    expect(second.searchParams.has("species")).toBe(false);
  });

  it("treats the API's 404 (no matches) as an empty page", async () => {
    mockFetch(jsonResponse({ error: "There is nothing here" }, 404));
    const page = await getCharacters(1, { name: "nobody" });
    expect(page).toEqual({ info: { count: 0, pages: 0, next: null, prev: null }, results: [] });
  });

  it("throws an ApiError on server errors", async () => {
    mockFetch(jsonResponse({}, 500));
    await expect(getCharacters(1)).rejects.toBeInstanceOf(ApiError);
  });
});

describe("getCharacter", () => {
  it("fetches one character by id", async () => {
    const fetchMock = mockFetch(jsonResponse(rick));
    await expect(getCharacter(1)).resolves.toEqual(rick);
    expect(requestedUrl(fetchMock).pathname).toBe("/api/character/1");
  });
});

describe("getEpisodesByIds", () => {
  it("fetches all episodes in a single request", async () => {
    const fetchMock = mockFetch(jsonResponse([makeEpisode(1), makeEpisode(2)]));
    const episodes = await getEpisodesByIds([1, 2]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("https://rickandmortyapi.com/api/episode/[1,2]");
    expect(episodes).toHaveLength(2);
  });

  it("normalises a single object response to an array", async () => {
    mockFetch(jsonResponse(makeEpisode(7)));
    await expect(getEpisodesByIds([7])).resolves.toEqual([makeEpisode(7)]);
  });

  it("does not call the API without ids", async () => {
    const fetchMock = mockFetch(jsonResponse([]));
    await expect(getEpisodesByIds([])).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
