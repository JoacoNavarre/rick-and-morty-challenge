import type { CharacterStatus } from "@/types/rickAndMorty";
import styles from "./StatusDot.module.css";

const LABEL: Record<CharacterStatus, string> = { Alive: "Alive", Dead: "Dead", unknown: "Unknown" };

export function StatusDot({ status }: { status: CharacterStatus }) {
  return <span className={`${styles.dot} ${styles[status]}`} role="img" aria-label={`Status: ${LABEL[status]}`} />;
}
