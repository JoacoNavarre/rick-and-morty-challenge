import type { Character } from "@/domain/character";
import type { Episode } from "@/domain/episode";
import type { CharacterDto, EpisodeDto } from "@/infrastructure/rickAndMorty/dtos";

// Domain fixtures: what the UI and the domain logic work with.

export function makeCharacter(overrides: Partial<Character> & { id: number }): Character {
  return {
    name: `Character ${overrides.id}`,
    status: "Alive",
    species: "Human",
    image: `https://rickandmortyapi.com/api/character/avatar/${overrides.id}.jpeg`,
    episodeIds: [],
    ...overrides,
  };
}

export function makeEpisode(id: number): Episode {
  return { id, name: `Episode ${id}`, airDate: "December 2, 2013", code: `S01E${String(id).padStart(2, "0")}` };
}

export const rick = makeCharacter({ id: 1, name: "Rick Sanchez", episodeIds: [1, 2, 3, 4] });
export const morty = makeCharacter({ id: 2, name: "Morty Smith", episodeIds: [2, 3, 5] });
export const birdperson = makeCharacter({ id: 47, name: "Birdperson", species: "Bird-Person", status: "Dead", episodeIds: [9] });

// API fixtures: raw responses, used only by infrastructure tests.

export function makeCharacterDto(overrides: Partial<CharacterDto> & { id: number }): CharacterDto {
  return {
    name: `Character ${overrides.id}`,
    status: "Alive",
    species: "Human",
    type: "",
    gender: "Male",
    image: `https://rickandmortyapi.com/api/character/avatar/${overrides.id}.jpeg`,
    origin: { name: "Earth", url: "" },
    location: { name: "Earth", url: "" },
    episode: [],
    url: `https://rickandmortyapi.com/api/character/${overrides.id}`,
    created: "2017-11-04T18:48:46.250Z",
    ...overrides,
  };
}

export function makeEpisodeDto(id: number): EpisodeDto {
  return {
    id,
    name: `Episode ${id}`,
    air_date: "December 2, 2013",
    episode: `S01E${String(id).padStart(2, "0")}`,
    characters: [],
    url: `https://rickandmortyapi.com/api/episode/${id}`,
    created: "2017-11-10T12:56:33.798Z",
  };
}
