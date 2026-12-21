import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useRepositories } from "./useRepositories";

describe("useRepositories", () => {
  it("fails loudly when no repositories were provided", () => {
    // React logs the thrown error; keep the test output clean.
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useRepositories())).toThrow(/inside <RepositoriesContext>/);
    consoleError.mockRestore();
  });
});
