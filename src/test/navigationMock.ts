import { useSyncExternalStore } from "react";
import { vi } from "vitest";

/** A tiny in-memory stand-in for the Next router, so URL state works in tests. */
let search = "";
const listeners = new Set<() => void>();

export const navigation = {
  setSearch(value: string) {
    search = value.replace(/^\?/, "");
    listeners.forEach((listener) => listener());
  },
  getSearch: () => search,
  replace: vi.fn((url: string) => navigation.setSearch(url.split("?")[1] ?? "")),
};

export const nextNavigationMock = {
  usePathname: () => "/",
  useRouter: () => ({ replace: navigation.replace, push: navigation.replace }),
  useSearchParams: () => {
    const value = useSyncExternalStore(
      (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      () => search,
    );
    return new URLSearchParams(value);
  },
};
