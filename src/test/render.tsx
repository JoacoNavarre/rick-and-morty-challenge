import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import type { Repositories } from "@/domain/repositories";
import { Providers } from "@/components/Providers/Providers";

/** Renders with the real providers, injecting the given (fake) repositories. */
export function renderWithProviders(ui: ReactElement, repositories: Repositories) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <Providers repositories={repositories} queryClient={queryClient}>
      {ui}
    </Providers>,
  );
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}
