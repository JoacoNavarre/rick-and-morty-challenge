import Image from "next/image";
import type { Character } from "@/types/rickAndMorty";
import { StatusDot } from "@/components/StatusDot/StatusDot";
import styles from "./CharacterCard.module.css";

interface CharacterCardProps {
  character: Character;
  selected: boolean;
  /** Set when the character is already picked on the other side. */
  disabledReason?: string;
  onSelect: (character: Character) => void;
}

export function CharacterCard({ character, selected, disabledReason, onSelect }: CharacterCardProps) {
  const disabled = Boolean(disabledReason);
  return (
    <button
      type="button"
      className={styles.card}
      aria-pressed={selected}
      disabled={disabled}
      title={disabledReason}
      onClick={() => onSelect(character)}
    >
      <Image className={styles.avatar} src={character.image} alt="" width={96} height={96} />
      <span className={styles.body}>
        <span className={styles.name}>{character.name}</span>
        <span className={styles.meta}>
          <StatusDot status={character.status} />
          {character.status === "unknown" ? "Unknown" : character.status} - {character.species}
        </span>
        {disabledReason && <span className={styles.badge}>{disabledReason}</span>}
      </span>
    </button>
  );
}
