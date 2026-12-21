import Image from "next/image";
import type { Character, Slot } from "@/types/rickAndMorty";
import styles from "./SelectionBar.module.css";

interface SelectionBarProps {
  first?: Character;
  second?: Character;
  onSwap: () => void;
  onClear: () => void;
}

function Pick({ slot, character }: { slot: Slot; character?: Character }) {
  return (
    <div className={styles.pick} data-slot={slot}>
      {character ? (
        <>
          <Image className={styles.avatar} src={character.image} alt="" width={44} height={44} />
          <span className={styles.name}>{character.name}</span>
        </>
      ) : (
        <>
          <span className={styles.placeholder} aria-hidden="true">?</span>
          <span className={styles.empty}>Pick character #{slot}</span>
        </>
      )}
    </div>
  );
}

export function SelectionBar({ first, second, onSwap, onClear }: SelectionBarProps) {
  const hasAny = Boolean(first || second);
  return (
    <div className={styles.bar} aria-label="Current comparison" role="group">
      <Pick slot={1} character={first} />
      <button
        type="button"
        className={styles.swap}
        onClick={onSwap}
        disabled={!hasAny}
        aria-label="Swap characters"
        title="Swap characters"
      >
        ⇄
      </button>
      <Pick slot={2} character={second} />
      <button type="button" className={styles.clear} onClick={onClear} disabled={!hasAny}>
        Clear
      </button>
    </div>
  );
}
