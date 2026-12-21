"use client";

import { createContext, useContext } from "react";
import type { Repositories } from "@/domain/repositories";

/**
 * Dependency injection for data access: hooks ask for the repositories they
 * need instead of importing a concrete API. The app provides the REST ones;
 * tests provide in-memory fakes.
 */
export const RepositoriesContext = createContext<Repositories | null>(null);

export function useRepositories(): Repositories {
  const repositories = useContext(RepositoriesContext);
  if (!repositories) throw new Error("useRepositories must be used inside <RepositoriesContext>");
  return repositories;
}
