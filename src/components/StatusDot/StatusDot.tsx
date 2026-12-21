import type { CharacterStatus } from "@/domain/character";
import styles from "./StatusDot.module.css";

const LABEL: Record<CharacterStatus, string> = { Alive: "Alive", Dead: "Dead", unknown: "Unknown" };

export function StatusDot({ status }: { status: CharacterStatus }) {
  return <span className={`${styles.dot} ${styles[status]}`} role="img" aria-label={`Status: ${LABEL[status]}`} />;
}
