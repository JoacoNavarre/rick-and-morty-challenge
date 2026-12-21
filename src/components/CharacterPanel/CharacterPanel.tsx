"use client";

import { useState } from "react";
import { EMPTY_FILTERS, type Character, type CharacterFilters as Filters } from "@/domain/character";
import type { Slot } from "@/domain/comparison";
import { useCharacters } from "@/hooks/useCharacters";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { CharacterCard } from "@/components/CharacterCard/CharacterCard";
import { CharacterFilters } from "@/components/CharacterFilters/CharacterFilters";
import { Pagination } from "@/components/Pagination/Pagination";
import styles from "./CharacterPanel.module.css";

interface CharacterPanelProps {
  slot: Slot;
  selectedId: number | null;
  /** The character picked in the other panel: it can't be picked here too. */
  otherSelectedId: number | null;
  onSelect: (slot: Slot, character: Character) => void;
}

const SKELETON_CARDS = 6;

export function CharacterPanel({ slot, selectedId, otherSelectedId, onSelect }: CharacterPanelProps) {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const debouncedFilters = useDebouncedValue(filters);
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } = useCharacters(page, debouncedFilters);

  const titleId = `character-${slot}-title`;
  const otherSlot = slot === 1 ? 2 : 1;

  const handleFiltersChange = (next: Filters) => {
    setFilters(next);
    setPage(1);
  };

  return (
    <section className={styles.panel} aria-labelledby={titleId} data-slot={slot}>
      <header className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          Character <span className={styles.number}>#{slot}</span>
        </h2>
        {data && <span className={styles.count}>{data.totalCount} found</span>}
      </header>

      <CharacterFilters idPrefix={`character-${slot}`} value={filters} onChange={handleFiltersChange} />

      <div className={styles.grid} aria-busy={isFetching} data-stale={isPlaceholderData || undefined}>
        {isPending &&
          Array.from({ length: SKELETON_CARDS }, (_, index) => (
            <div key={index} className={styles.skeleton} data-testid="card-skeleton" />
          ))}

        {isError && (
          <div className={styles.message} role="alert">
            <p>Couldn&apos;t load characters.</p>
            <button type="button" className={styles.retry} onClick={() => refetch()}>
              Try again
            </button>
          </div>
        )}

        {data?.items.length === 0 && (
          <p className={styles.message}>No characters match your search.</p>
        )}

        {data?.items.map((character) => (
          <CharacterCard
            key={character.id}
            character={character}
            selected={character.id === selectedId}
            disabledReason={character.id === otherSelectedId ? `Selected as #${otherSlot}` : undefined}
            onSelect={(picked) => onSelect(slot, picked)}
          />
        ))}
      </div>

      {data && (
        <Pagination
          label={`Character #${slot} pages`}
          page={page}
          totalPages={data.totalPages}
          onPageChange={setPage}
          disabled={isFetching}
        />
      )}
    </section>
  );
}
