"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import type { Character } from "@/domain/character";
import { EMPTY_SELECTION, selectIn, type Selection, type Slot } from "@/domain/comparison";
import { queryKeys } from "./queryKeys";

const PARAM: Record<Slot, string> = { 1: "c1", 2: "c2" };

function parseId(value: string | null): number | null {
  const id = Number(value);
  return value && Number.isInteger(id) && id > 0 ? id : null;
}

function readIds(params: URLSearchParams): Selection {
  const first = parseId(params.get(PARAM[1]));
  const second = parseId(params.get(PARAM[2]));
  // The same character can't be both sides of a comparison.
  return { 1: first, 2: second === first ? null : second };
}

/**
 * Selection state is local (so fast consecutive clicks never read a stale URL)
 * and mirrored to the URL (?c1=1&c2=2) so a comparison survives a reload and
 * can be shared as a link.
 */
export function useCharacterSelection() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const [ids, setIds] = useState<Selection>(() => readIds(searchParams));

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    for (const slot of [1, 2] as const) {
      const id = ids[slot];
      if (id === null) params.delete(PARAM[slot]);
      else params.set(PARAM[slot], String(id));
    }
    const query = params.toString();
    if (query === searchParams.toString()) return;
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [ids, pathname, router, searchParams]);

  const select = useCallback(
    (slot: Slot, character: Character) => {
      // We already hold the full character: seed the cache so no refetch is needed.
      queryClient.setQueryData(queryKeys.character(character.id), character);
      setIds((current) => selectIn(current, slot, character.id));
    },
    [queryClient],
  );

  const clear = useCallback(() => setIds(EMPTY_SELECTION), []);

  return { ids, select, clear };
}
