import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { makeEpisode } from "@/test/fixtures";
import { EpisodeList } from "./EpisodeList";

describe("EpisodeList", () => {
  it("lists episode code, name and air date with a count", () => {
    render(
      <EpisodeList id="t" variant="shared" title="Shared" emptyMessage="none" episodes={[makeEpisode(1), makeEpisode(2)]} />,
    );
    const items = within(screen.getByRole("list")).getAllByRole("listitem");

    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("S01E01Episode 1December 2, 2013");
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("shows the empty message when there are no episodes", () => {
    render(<EpisodeList id="t" variant="first" title="Only" emptyMessage="Nothing here" episodes={[]} />);
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("shows a loading state", () => {
    render(<EpisodeList id="t" variant="second" title="Only" emptyMessage="none" isLoading />);
    expect(screen.getByText(/loading episodes/i)).toBeInTheDocument();
  });
});
