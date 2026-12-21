import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { birdperson, makeCharacter, makeEpisode, morty, rick } from "@/test/fixtures";
import { createFakeRepositories } from "@/test/fakeRepositories";
import { renderWithProviders } from "@/test/render";
import { navigation } from "@/test/navigationMock";
import { CharacterComparator } from "./CharacterComparator";

vi.mock("next/navigation", async () => (await import("@/test/navigationMock")).nextNavigationMock);

const summer = makeCharacter({ id: 3, name: "Summer Smith", status: "Alive", episodeIds: [6] });
// Only reachable through filters: it is on no unfiltered page.
const squanchy = makeCharacter({ id: 4, name: "Squanchy", species: "Alien", episodeIds: [7] });

const panel = (slot: 1 | 2) => screen.getByRole("region", { name: `Character #${slot}` });
const episodeIn = (title: RegExp) =>
  within(screen.getByRole("region", { name: title }))
    .getAllByRole("listitem")
    .map((item) => item.textContent);

describe("CharacterComparator", () => {
  let repositories: ReturnType<typeof createFakeRepositories>;
  const renderComparator = () => renderWithProviders(<CharacterComparator />, repositories);

  beforeEach(() => {
    navigation.setSearch("");
    navigation.replace.mockClear();
    // No network: the app gets in-memory repositories through dependency injection.
    repositories = createFakeRepositories({
      pages: [[rick, morty, birdperson], [summer]],
      characters: [rick, morty, birdperson, summer, squanchy],
      episodes: [1, 2, 3, 4, 5, 6, 7, 9].map(makeEpisode),
    });
  });

  it("lists characters in both panels", async () => {
    renderComparator();

    for (const slot of [1, 2] as const) {
      expect(await within(panel(slot)).findByRole("button", { name: /rick sanchez/i })).toBeInTheDocument();
      expect(within(panel(slot)).getByText(/of 2/)).toHaveTextContent("Page 1 of 2");
    }
  });

  it("does not show episodes until a character is selected on each side", async () => {
    const user = userEvent.setup();
    renderComparator();

    expect(screen.getByText(/select a character in character #1 and in character #2/i)).toBeInTheDocument();

    await user.click(await within(panel(1)).findByRole("button", { name: /rick sanchez/i }));
    expect(await screen.findByText(/now select a character in character #2/i)).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /shared episodes/i })).not.toBeInTheDocument();
    expect(repositories.episodes.getByIds).not.toHaveBeenCalled();
  });

  it("splits the episodes of the two selected characters into three lists", async () => {
    const user = userEvent.setup();
    renderComparator();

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
    expect(repositories.episodes.getByIds).toHaveBeenCalledTimes(1);
    expect(repositories.episodes.getByIds.mock.calls[0][0]).toEqual([1, 2, 3, 4, 5]);
    expect(navigation.getSearch()).toBe("c1=1&c2=2");
  });

  it("shows an empty message when the characters never share an episode", async () => {
    const user = userEvent.setup();
    renderComparator();

    await user.click(await within(panel(1)).findByRole("button", { name: /rick sanchez/i }));
    await user.click(within(panel(2)).getByRole("button", { name: /birdperson/i }));

    expect(await screen.findByText("Rick Sanchez and Birdperson never appear in the same episode.")).toBeInTheDocument();
  });

  it("prevents choosing the same character on both sides", async () => {
    const user = userEvent.setup();
    renderComparator();

    await user.click(await within(panel(1)).findByRole("button", { name: /rick sanchez/i }));

    const rickOnTheRight = within(panel(2)).getByRole("button", { name: /rick sanchez/i });
    expect(rickOnTheRight).toBeDisabled();
    expect(within(panel(2)).getByText("Selected as #1")).toBeInTheDocument();
  });

  it("keeps both picks when they are made in quick succession", async () => {
    renderComparator();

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
    renderComparator();

    const card = await within(panel(1)).findByRole("button", { name: /rick sanchez/i });
    await user.click(card);
    expect(card).toHaveAttribute("aria-pressed", "true");
    await user.click(card);
    expect(card).toHaveAttribute("aria-pressed", "false");
    expect(navigation.getSearch()).toBe("");
  });

  it("restores a comparison from the URL", async () => {
    navigation.setSearch("c1=2&c2=1");
    renderComparator();

    await waitFor(() => expect(episodeIn(/character #1 - only episodes/i)).toEqual(["S01E05Episode 5December 2, 2013"]));
    expect(within(panel(1)).getByRole("button", { name: /morty smith/i })).toHaveAttribute("aria-pressed", "true");
  });

  it("clears the comparison", async () => {
    navigation.setSearch("c1=1&c2=2");
    const user = userEvent.setup();
    renderComparator();

    await screen.findByRole("region", { name: /shared episodes/i });
    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(await screen.findByText(/select a character in character #1 and in character #2/i)).toBeInTheDocument();
  });

  it("paginates each panel on its own", async () => {
    const user = userEvent.setup();
    renderComparator();

    await within(panel(1)).findByRole("button", { name: /rick sanchez/i });
    await user.click(within(panel(1)).getByRole("button", { name: "Next page" }));

    expect(await within(panel(1)).findByRole("button", { name: /summer smith/i })).toBeInTheDocument();
    expect(within(panel(2)).getByRole("button", { name: /rick sanchez/i })).toBeInTheDocument();
  });

  it("searches by name and tells the user when nothing matches", async () => {
    const user = userEvent.setup();
    renderComparator();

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
    renderComparator();

    await within(panel(2)).findByRole("button", { name: /rick sanchez/i });
    await user.selectOptions(within(panel(2)).getByRole("combobox", { name: /filter by species/i }), "Alien");

    expect(await within(panel(2)).findByRole("button", { name: /squanchy/i }, { timeout: 2000 })).toBeInTheDocument();
    await waitFor(() => expect(within(panel(2)).queryByRole("button", { name: /rick sanchez/i })).not.toBeInTheDocument());
    // The other panel keeps its own filters.
    expect(within(panel(1)).getByRole("button", { name: /rick sanchez/i })).toBeInTheDocument();
    expect(repositories.characters.getPage).toHaveBeenCalledWith(1, { name: "", status: "", species: "Alien" }, expect.anything());
  });

  it("offers a retry when the characters can't be loaded", async () => {
    // Both panels start on the same page, so they share a single (failing) request.
    repositories.characters.getPage.mockRejectedValueOnce(new Error("Server error"));
    const user = userEvent.setup();
    renderComparator();

    const alert = await within(panel(1)).findByRole("alert");
    expect(alert).toHaveTextContent("Couldn't load characters.");
    await user.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(await within(panel(1)).findByRole("button", { name: /rick sanchez/i })).toBeInTheDocument();
  });
});
