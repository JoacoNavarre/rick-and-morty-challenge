import { Suspense } from "react";
import { CharacterComparator } from "@/components/CharacterComparator/CharacterComparator";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <header className={styles.hero}>
        <h1 className={styles.heading}>
          Rick &amp; Morty <span>Episode Matcher</span>
        </h1>
        <p className={styles.lead}>
          Pick one character on each side to see the episodes they share and the ones they star in alone.
        </p>
      </header>
      {/* The selection is read from the URL, which is only known at request time. */}
      <Suspense fallback={<p className={styles.lead}>Loading…</p>}>
        <CharacterComparator />
      </Suspense>
      <footer className={styles.footer}>
        Data from <a href="https://rickandmortyapi.com/">rickandmortyapi.com</a>
      </footer>
    </main>
  );
}
