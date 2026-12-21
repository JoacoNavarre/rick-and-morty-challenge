import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { createElement, type ImgHTMLAttributes } from "react";

// next/image needs the Next runtime; a plain <img> is enough to test our components.
vi.mock("next/image", () => ({
  default: ({ src, alt, width, height, className }: ImgHTMLAttributes<HTMLImageElement>) =>
    createElement("img", { src, alt, width, height, className }),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
