import { describe, expect, it } from "vitest";
import { selectIn } from "./useCharacterSelection";

describe("selectIn", () => {
  it("selects a character in the given slot", () => {
    expect(selectIn({ 1: null, 2: null }, 1, 5)).toEqual({ 1: 5, 2: null });
  });

  it("replaces the previous pick in that slot", () => {
    expect(selectIn({ 1: 5, 2: 7 }, 2, 9)).toEqual({ 1: 5, 2: 9 });
  });

  it("deselects when the same character is picked again", () => {
    expect(selectIn({ 1: 5, 2: 7 }, 1, 5)).toEqual({ 1: null, 2: 7 });
  });

  it("ignores a character already picked on the other side", () => {
    const ids = { 1: 5, 2: 7 } as const;
    expect(selectIn(ids, 2, 5)).toBe(ids);
  });
});
