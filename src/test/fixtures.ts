import type { Character, Episode, Paginated } from "@/types/rickAndMorty";

const episodeUrl = (id: number) => `https://rickandmortyapi.com/api/episode/${id}`;

export function makeCharacter(overrides: Partial<Character> & { id: number; episodeIds?: number[] }): Character {
  const { episodeIds = [], ...rest } = overrides;
  return {
    name: `Character ${overrides.id}`,
    status: "Alive",
    species: "Human",
    type: "",
    gender: "Male",
    image: `https://rickandmortyapi.com/api/character/avatar/${overrides.id}.jpeg`,
    origin: { name: "Earth", url: "" },
    location: { name: "Earth", url: "" },
    episode: episodeIds.map(episodeUrl),
    ...rest,
  };
}

export function makeEpisode(id: number): Episode {
  return { id, name: `Episode ${id}`, air_date: "December 2, 2013", episode: `S01E${String(id).padStart(2, "0")}` };
}

export function makePage(results: Character[], pages = 1): Paginated<Character> {
  return { info: { count: results.length, pages, next: null, prev: null }, results };
}

export const rick = makeCharacter({ id: 1, name: "Rick Sanchez", episodeIds: [1, 2, 3, 4] });
export const morty = makeCharacter({ id: 2, name: "Morty Smith", episodeIds: [2, 3, 5] });
export const birdperson = makeCharacter({ id: 47, name: "Birdperson", species: "Bird-Person", status: "Dead", episodeIds: [9] });
