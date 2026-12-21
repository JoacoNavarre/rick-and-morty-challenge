import type { Character } from "@/domain/character";
import type { Episode } from "@/domain/episode";
import type { Page } from "@/domain/page";
import type { CharacterDto, EpisodeDto, PaginatedDto } from "./dtos";

/** "https://rickandmortyapi.com/api/episode/28" -> 28 */
export function episodeIdFromUrl(url: string): number {
  const id = Number(url.split("/").filter(Boolean).pop());
  if (!Number.isInteger(id) || id <= 0) throw new Error(`Invalid episode url: ${url}`);
  return id;
}

export function toCharacter(dto: CharacterDto): Character {
  return {
    id: dto.id,
    name: dto.name,
    status: dto.status,
    species: dto.species,
    image: dto.image,
    episodeIds: dto.episode.map(episodeIdFromUrl),
  };
}

export function toEpisode(dto: EpisodeDto): Episode {
  return { id: dto.id, name: dto.name, airDate: dto.air_date, code: dto.episode };
}

export function toPage<Dto, Entity>(dto: PaginatedDto<Dto>, map: (item: Dto) => Entity): Page<Entity> {
  return { items: dto.results.map(map), totalCount: dto.info.count, totalPages: dto.info.pages };
}
