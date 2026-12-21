import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { birdperson, makeCharacter, makeEpisode, makePage, morty, rick } from "@/test/fixtures";
import { jsonResponse, renderWithClient } from "@/test/render";
import { navigation } from "@/test/navigationMock";
import { CharacterComparator } from "./CharacterComparator";

vi.mock("next/navigation", async () => (await import("@/test/navigationMock")).nextNavigationMock);

const summer = makeCharacter({ id: 3, name: "Summer Smith", status: "Alive", episodeIds: [6] });
// Only reachable through filters: it is on no unfiltered page.
const squanchy = makeCharacter({ id: 4, name: "Squanchy", species: "Alien", episodeIds: [7] });
const characters = [rick, morty, birdperson, summer, squanchy];

/** A fake of the parts of the Rick and Morty API the app uses. */
function fakeApi(input: RequestInfo | URL) {
  const url = new URL(String(input));
  const path = url.pathname.replace("/api", "");

  if (path === "/character/") {
    const name = url.searchParams.get("name")?.toLowerCase();
    const species = url.searchParams.get("species")?.toLowerCase();
    if (name || species) {
      // Like the real API, filters match partially and case-insensitively.
      const matches = characters.filter(
        (c) =>
          (!name || c.name.toLowerCase().includes(name)) && (!species || c.species.toLowerCase().includes(species)),
      );
      return matches.length ? jsonResponse(makePage(matches)) : jsonResponse({ error: "There is nothing here" }, 404);
    }
    const page = Number(url.searchParams.get("page"));
    return jsonResponse(makePage(page === 1 ? [rick, morty, birdperson] : [summer], 2));
  }

  const characterMatch = path.match(/^\/character\/(\d+)$/);
  if (characterMatch) {
    const character = characters.find((c) => c.id === Number(characterMatch[1]));
    return character ? jsonResponse(character) : jsonResponse({ error: "Character not found" }, 404);
  }

  const episodesMatch = decodeURIComponent(path).match(/^\/episode\/\[(.*)\]$/);
  if (episodesMatch) return jsonResponse(episodesMatch[1].split(",").map((id) => makeEpisode(Number(id))));

  return jsonResponse({ error: "Unexpected request" }, 500);
}

const panel = (slot: 1 | 2) => screen.getByRole("region", { name: `Character #${slot}` });
const episodeIn = (title: RegExp) =>
  within(screen.getByRole("region", { name: title }))
    .getAllByRole("listitem")
    .map((item) => item.textContent);

describe("CharacterComparator", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    navigation.setSearch("");
    navigation.replace.mockClear();
    fetchMock = vi.fn(async (input: RequestInfo | URL) => fakeApi(input));
    vi.stubGlobal("fetch", fetchMock);
  });

  it("lists characters in both panels", async () => {
    renderWithClient(<CharacterComparator />);

    for (const slot of [1, 2] as const) {
      expect(await within(panel(slot)).findByRole("button", { name: /rick sanchez/i })).toBeInTheDocument();
      expect(within(panel(slot)).getByText(/of 2/)).toHaveTextContent("Page 1 of 2");
    }
  });

  it("does not show episodes until a character is selected on each side", async () => {
    const user = userEvent.setup();
    renderWithClient(<CharacterComparator />);

    expect(screen.getByText(/select a character in character #1 and in character #2/i)).toBeInTheDocument();

    await user.click(await within(panel(1)).findByRole("button", { name: /rick sanchez/i }));
    expect(await screen.findByText(/now select a character in character #2/i)).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /shared episodes/i })).not.toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/episode/"))).toBe(false);
  });

  it("splits the episodes of the two selected characters into three lists", async () => {
    const user = userEvent.setup();
    renderWithClient(<CharacterComparator />);

    await user.click(await within(panel(1)).findByRole("button", { name: /rick sanchez/i }));
    await user.click(within(panel(2)).getByRole("button", { name: /morty smith/i }));

    await screen.findByRole("region", { name: /shared episodes/i });
    await waitFor(() => expect(episodeIn(/shared episodes/i)).toHaveLength(2));

    expect(episodeIn(/character #1 - only episodes/i)).toEqual([
      "S01E01Episode 1December 2, 2013",
      "S01E04Episode 4December 2, 2013",
    ]);
    expect(episodeIn(/shared episodes/i)).toEqual([
      "S01E02Episode 2December 2, 2013",
      "S01E03Episode 3December 2, 2013",
    ]);
    expect(episodeIn(/character #2 - only episodes/i)).toEqual(["S01E05Episode 5December 2, 2013"]);

    // Every episode came from one request.
    expect(fetchMock.mock.calls.filter(([url]) => String(url).includes("/episode/"))).toHaveLength(1);
    expect(navigation.getSearch()).toBe("c1=1&c2=2");
  });

  it("shows an empty message when the characters never share an episode", async () => {
    const user = userEvent.setup();
    renderWithClient(<CharacterComparator />);

    await user.click(await within(panel(1)).findByRole("button", { name: /rick sanchez/i }));
    await user.click(within(panel(2)).getByRole("button", { name: /birdperson/i }));

    expect(await screen.findByText("Rick Sanchez and Birdperson never appear in the same episode.")).toBeInTheDocument();
  });

  it("prevents choosing the same character on both sides", async () => {
    const user = userEvent.setup();
    renderWithClient(<CharacterComparator />);

    await user.click(await within(panel(1)).findByRole("button", { name: /rick sanchez/i }));

    const rickOnTheRight = within(panel(2)).getByRole("button", { name: /rick sanchez/i });
    expect(rickOnTheRight).toBeDisabled();
    expect(within(panel(2)).getByText("Selected as #1")).toBeInTheDocument();
  });

  it("keeps both picks when they are made in quick succession", async () => {
    renderWithClient(<CharacterComparator />);

    const rickCard = await within(panel(1)).findByRole("button", { name: /rick sanchez/i });
    const mortyCard = within(panel(2)).getByRole("button", { name: /morty smith/i });
    // Two clicks in the same tick, before the URL has had a chance to update.
    act(() => {
      rickCard.click();
      mortyCard.click();
    });

    await waitFor(() => expect(navigation.getSearch()).toBe("c1=1&c2=2"));
    expect(await screen.findByRole("region", { name: /shared episodes/i })).toBeInTheDocument();
  });

  it("deselects a character when its card is clicked again", async () => {
    const user = userEvent.setup();
    renderWithClient(<CharacterComparator />);

    const card = await within(panel(1)).findByRole("button", { name: /rick sanchez/i });
    await user.click(card);
    expect(card).toHaveAttribute("aria-pressed", "true");
    await user.click(card);
    expect(card).toHaveAttribute("aria-pressed", "false");
    expect(navigation.getSearch()).toBe("");
  });

  it("restores a comparison from the URL", async () => {
    navigation.setSearch("c1=2&c2=1");
    renderWithClient(<CharacterComparator />);

    await waitFor(() => expect(episodeIn(/character #1 - only episodes/i)).toEqual(["S01E05Episode 5December 2, 2013"]));
    expect(within(panel(1)).getByRole("button", { name: /morty smith/i })).toHaveAttribute("aria-pressed", "true");
  });

  it("clears the comparison", async () => {
    navigation.setSearch("c1=1&c2=2");
    const user = userEvent.setup();
    renderWithClient(<CharacterComparator />);

    await screen.findByRole("region", { name: /shared episodes/i });
    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(await screen.findByText(/select a character in character #1 and in character #2/i)).toBeInTheDocument();
  });

  it("paginates each panel on its own", async () => {
    const user = userEvent.setup();
    renderWithClient(<CharacterComparator />);

    await within(panel(1)).findByRole("button", { name: /rick sanchez/i });
    await user.click(within(panel(1)).getByRole("button", { name: "Next page" }));

    expect(await within(panel(1)).findByRole("button", { name: /summer smith/i })).toBeInTheDocument();
    expect(within(panel(2)).getByRole("button", { name: /rick sanchez/i })).toBeInTheDocument();
  });

  it("searches by name and tells the user when nothing matches", async () => {
    const user = userEvent.setup();
    renderWithClient(<CharacterComparator />);

    const search = within(panel(1)).getByRole("searchbox", { name: /search by name/i });
    await user.type(search, "bird");
    expect(await within(panel(1)).findByRole("button", { name: /birdperson/i }, { timeout: 2000 })).toBeInTheDocument();
    await waitFor(() => expect(within(panel(1)).queryByRole("button", { name: /rick sanchez/i })).not.toBeInTheDocument());

    await user.clear(search);
    await user.type(search, "zzz");
    expect(await within(panel(1)).findByText("No characters match your search.", {}, { timeout: 2000 })).toBeInTheDocument();
  });

  it("filters each panel by species", async () => {
    const user = userEvent.setup();
    renderWithClient(<CharacterComparator />);

    await within(panel(2)).findByRole("button", { name: /rick sanchez/i });
    await user.selectOptions(within(panel(2)).getByRole("combobox", { name: /filter by species/i }), "Alien");

    expect(await within(panel(2)).findByRole("button", { name: /squanchy/i }, { timeout: 2000 })).toBeInTheDocument();
    await waitFor(() => expect(within(panel(2)).queryByRole("button", { name: /rick sanchez/i })).not.toBeInTheDocument());
    // The other panel keeps its own filters.
    expect(within(panel(1)).getByRole("button", { name: /rick sanchez/i })).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => new URL(String(url)).searchParams.get("species") === "Alien")).toBe(true);
  });

  it("offers a retry when the characters can't be loaded", async () => {
    // Both panels start on the same page, so they share a single (failing) request.
    fetchMock.mockResolvedValueOnce(jsonResponse({}, 500));
    const user = userEvent.setup();
    renderWithClient(<CharacterComparator />);

    const alert = await within(panel(1)).findByRole("alert");
    expect(alert).toHaveTextContent("Couldn't load characters.");
    await user.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(await within(panel(1)).findByRole("button", { name: /rick sanchez/i })).toBeInTheDocument();
  });
});
