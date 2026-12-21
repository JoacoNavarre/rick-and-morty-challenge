"use client";

import { useCharacterSelection } from "@/hooks/useCharacterSelection";
import { useCharacter } from "@/hooks/useCharacters";
import { CharacterPanel } from "@/components/CharacterPanel/CharacterPanel";
import { SelectionBar } from "@/components/SelectionBar/SelectionBar";
import { EpisodesBoard } from "@/components/EpisodesBoard/EpisodesBoard";
import styles from "./CharacterComparator.module.css";

export function CharacterComparator() {
  const { ids, select, swap, clear } = useCharacterSelection();
  const { data: first } = useCharacter(ids[1]);
  const { data: second } = useCharacter(ids[2]);

  return (
    <div className={styles.layout}>
      <SelectionBar first={first} second={second} onSwap={swap} onClear={clear} />
      <div className={styles.panels}>
        <CharacterPanel slot={1} selectedId={ids[1]} otherSelectedId={ids[2]} onSelect={select} />
        <CharacterPanel slot={2} selectedId={ids[2]} otherSelectedId={ids[1]} onSelect={select} />
      </div>
      <EpisodesBoard first={first} second={second} />
    </div>
  );
}
