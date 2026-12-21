import type { ReactNode } from "react";
import type { Episode } from "@/types/rickAndMorty";
import styles from "./EpisodeList.module.css";

interface EpisodeListProps {
  id: string;
  title: ReactNode;
  episodes?: Episode[];
  isLoading?: boolean;
  emptyMessage: string;
  variant: "first" | "shared" | "second";
}

export function EpisodeList({ id, title, episodes, isLoading = false, emptyMessage, variant }: EpisodeListProps) {
  return (
    <section className={styles.section} aria-labelledby={id} data-variant={variant}>
      <header className={styles.header}>
        <h3 id={id} className={styles.title}>
          {title}
        </h3>
        {episodes && <span className={styles.count}>{episodes.length}</span>}
      </header>

      {isLoading && <p className={styles.message}>Loading episodes…</p>}

      {episodes?.length === 0 && <p className={styles.message}>{emptyMessage}</p>}

      {episodes && episodes.length > 0 && (
        <ol className={styles.list}>
          {episodes.map((episode) => (
            <li key={episode.id} className={styles.item}>
              <span className={styles.code}>{episode.episode}</span>
              <span className={styles.name}>{episode.name}</span>
              <time className={styles.date}>{episode.air_date}</time>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
