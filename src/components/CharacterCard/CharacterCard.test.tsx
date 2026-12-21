import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { birdperson, rick } from "@/test/fixtures";
import { CharacterCard } from "./CharacterCard";

describe("CharacterCard", () => {
  it("shows name, status and species", () => {
    render(<CharacterCard character={birdperson} selected={false} onSelect={vi.fn()} />);

    expect(screen.getByText("Birdperson")).toBeInTheDocument();
    expect(screen.getByText("Dead - Bird-Person")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Status: Dead" })).toBeInTheDocument();
  });

  it("calls onSelect with the character when clicked", async () => {
    const onSelect = vi.fn();
    render(<CharacterCard character={rick} selected={false} onSelect={onSelect} />);

    await userEvent.click(screen.getByRole("button", { name: /rick sanchez/i }));
    expect(onSelect).toHaveBeenCalledWith(rick);
  });

  it("exposes the selected state to assistive tech", () => {
    render(<CharacterCard character={rick} selected onSelect={vi.fn()} />);
    expect(screen.getByRole("button", { name: /rick sanchez/i })).toHaveAttribute("aria-pressed", "true");
  });

  it("cannot be picked when it is disabled", async () => {
    const onSelect = vi.fn();
    render(<CharacterCard character={rick} selected={false} disabledReason="Selected as #1" onSelect={onSelect} />);

    const card = screen.getByRole("button", { name: /rick sanchez/i });
    expect(card).toBeDisabled();
    expect(screen.getByText("Selected as #1")).toBeInTheDocument();
    await userEvent.click(card);
    expect(onSelect).not.toHaveBeenCalled();
  });
});
