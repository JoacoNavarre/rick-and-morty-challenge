"use client";

import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Repositories } from "@/domain/repositories";
import { restRepositories } from "@/infrastructure/rickAndMorty/restRepositories";
import { RepositoriesContext } from "@/hooks/useRepositories";

interface ProvidersProps {
  children: ReactNode;
  /** Defaults to the Rick and Morty REST API; tests pass fakes. */
  repositories?: Repositories;
  queryClient?: QueryClient;
}

/** Composition root: the one place where concrete implementations are chosen. */
export function Providers({ children, repositories = restRepositories, queryClient }: ProvidersProps) {
  const [client] = useState(
    () =>
      queryClient ??
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 5 * 60 * 1000, refetchOnWindowFocus: false, retry: 1 },
        },
      }),
  );
  return (
    <RepositoriesContext value={repositories}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </RepositoriesContext>
  );
}
