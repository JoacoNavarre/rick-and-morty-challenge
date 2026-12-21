"use client";

import type { Character } from "@/types/rickAndMorty";
import { useEpisodeComparison } from "@/hooks/useEpisodeComparison";
import { EpisodeList } from "@/components/EpisodeList/EpisodeList";
import styles from "./EpisodesBoard.module.css";

interface EpisodesBoardProps {
  first?: Character;
  second?: Character;
}

function missingSelectionMessage(first?: Character, second?: Character): string {
  if (!first && !second) return "Select a character in Character #1 and in Character #2 to compare their episodes.";
  if (!first) return "Now select a character in Character #1.";
  return "Now select a character in Character #2.";
}

export function EpisodesBoard({ first, second }: EpisodesBoardProps) {
  const { groups, isReady, isPending, isError, refetch } = useEpisodeComparison(first, second);

  if (!isReady || !first || !second) {
    return (
      <section className={styles.callout} aria-labelledby="episodes-title">
        <h2 id="episodes-title" className={styles.calloutTitle}>
          Episodes
        </h2>
        <p>{missingSelectionMessage(first, second)}</p>
      </section>
    );
  }

  if (isError) {
    return (
      <section className={styles.callout} role="alert">
        <p>Couldn&apos;t load the episodes.</p>
        <button type="button" className={styles.retry} onClick={() => refetch()}>
          Try again
        </button>
      </section>
    );
  }

  return (
    <div className={styles.board} aria-busy={isPending}>
      <EpisodeList
        id="only-first-title"
        variant="first"
        title={<>Character #1 - Only Episodes <small>({first.name})</small></>}
        episodes={groups?.onlyFirst}
        isLoading={isPending}
        emptyMessage={`${first.name} has no episodes without ${second.name}.`}
      />
      <EpisodeList
        id="shared-title"
        variant="shared"
        title="Characters #1 & #2 - Shared Episodes"
        episodes={groups?.shared}
        isLoading={isPending}
        emptyMessage={`${first.name} and ${second.name} never appear in the same episode.`}
      />
      <EpisodeList
        id="only-second-title"
        variant="second"
        title={<>Character #2 - Only Episodes <small>({second.name})</small></>}
        episodes={groups?.onlySecond}
        isLoading={isPending}
        emptyMessage={`${second.name} has no episodes without ${first.name}.`}
      />
    </div>
  );
}
