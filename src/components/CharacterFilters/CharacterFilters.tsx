import type { CharacterFilters as Filters, CharacterStatus } from "@/types/rickAndMorty";
import styles from "./CharacterFilters.module.css";

interface CharacterFiltersProps {
  idPrefix: string;
  value: Required<Filters>;
  onChange: (value: Required<Filters>) => void;
}

const STATUS_OPTIONS: { value: CharacterStatus | ""; label: string }[] = [
  { value: "", label: "Any status" },
  { value: "Alive", label: "Alive" },
  { value: "Dead", label: "Dead" },
  { value: "unknown", label: "Unknown" },
];

/** Species used by the API. Its filter matches partially: "Human" also returns "Humanoid". */
const SPECIES_OPTIONS = [
  "Human",
  "Humanoid",
  "Alien",
  "Animal",
  "Robot",
  "Mythological Creature",
  "Cronenberg",
  "Poopybutthole",
  "Disease",
  "unknown",
];

export function CharacterFilters({ idPrefix, value, onChange }: CharacterFiltersProps) {
  return (
    <div className={styles.filters} role="search">
      <label className="visually-hidden" htmlFor={`${idPrefix}-name`}>
        Search by name
      </label>
      <input
        id={`${idPrefix}-name`}
        className={styles.input}
        type="search"
        placeholder="Search by name…"
        value={value.name}
        onChange={(event) => onChange({ ...value, name: event.target.value })}
      />
      <label className="visually-hidden" htmlFor={`${idPrefix}-status`}>
        Filter by status
      </label>
      <select
        id={`${idPrefix}-status`}
        className={styles.select}
        value={value.status}
        onChange={(event) => onChange({ ...value, status: event.target.value as CharacterStatus | "" })}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <label className="visually-hidden" htmlFor={`${idPrefix}-species`}>
        Filter by species
      </label>
      <select
        id={`${idPrefix}-species`}
        className={styles.select}
        value={value.species}
        onChange={(event) => onChange({ ...value, species: event.target.value })}
      >
        <option value="">Any species</option>
        {SPECIES_OPTIONS.map((species) => (
          <option key={species} value={species}>
            {species === "unknown" ? "Unknown" : species}
          </option>
        ))}
      </select>
    </div>
  );
}
