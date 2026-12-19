import type { CategoryId } from "../data/categories";
import type { Coordinates, Workshop } from "../types";
import { calculateDistanceKm } from "./distance";

export type SortDirection = "nearest" | "farthest";
export type WorkshopCategoryFilter = CategoryId | "all";

export interface WorkshopSearchResult {
  workshop: Workshop;
  distanceKm: number | null;
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

export function searchWorkshops(
  workshops: Workshop[],
  category: WorkshopCategoryFilter,
  nameQuery: string,
  origin: Coordinates | null,
  sortDirection: SortDirection,
): WorkshopSearchResult[] {
  const query = normalizeText(nameQuery);
  const filtered = workshops
    .filter(
      (workshop) =>
        workshop.ativo && (category === "all" || workshop.categoria === category),
    )
    .filter((workshop) => !query || normalizeText(workshop.nomeAtelie).includes(query))
    .map((workshop) => ({
      workshop,
      distanceKm:
        origin && workshop.lat !== null && workshop.lng !== null
          ? calculateDistanceKm(origin, { lat: workshop.lat, lng: workshop.lng })
          : null,
    }));

  return filtered.sort((left, right) => {
    if (origin) {
      if (left.distanceKm === null && right.distanceKm !== null) return 1;
      if (left.distanceKm !== null && right.distanceKm === null) return -1;
      if (left.distanceKm !== null && right.distanceKm !== null) {
        const difference = left.distanceKm - right.distanceKm;
        if (difference !== 0) return sortDirection === "nearest" ? difference : -difference;
      }
    } else {
      const featuredDifference = Number(Boolean(right.workshop.destaque)) - Number(Boolean(left.workshop.destaque));
      if (featuredDifference !== 0) return featuredDifference;
    }

    return left.workshop.nomeAtelie.localeCompare(right.workshop.nomeAtelie, "pt-BR");
  });
}
