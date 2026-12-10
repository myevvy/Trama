import { lazy, Suspense } from "react";
import { ArrowUpRight, MapPin, MapPinned, Navigation, Sparkles } from "lucide-react";
import { getCategoryLabel } from "../data/categories";
import { formatDistance } from "../lib/distance";
import type { Coordinates, Workshop } from "../types";
import type { WorkshopSearchResult } from "../lib/workshops";

const WorkshopMap = lazy(() => import("./WorkshopMap"));

interface WorkshopCardProps {
  result: WorkshopSearchResult;
  index: number;
  mapOpen: boolean;
  origin: Coordinates | null;
  onToggleMap: () => void;
}

function getDirectionsUrl(workshop: Workshop, origin: Coordinates | null): string {
  const url = new URL("https://www.openstreetmap.org/directions");
  if (workshop.lat !== null && workshop.lng !== null) {
    const route = [
      ...(origin ? [`${origin.lat},${origin.lng}`] : []),
      `${workshop.lat},${workshop.lng}`,
    ].join(";");
    url.searchParams.set("engine", "fossgis_osrm_car");
    url.searchParams.set("route", route);
  } else {
    const searchUrl = new URL("https://www.openstreetmap.org/search");
    searchUrl.searchParams.set("query", `${workshop.endereco}, ${workshop.cep}`);
    return searchUrl.toString();
  }
  return url.toString();
}

function getSafeWebsiteUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export default function WorkshopCard({
  result,
  index,
  mapOpen,
  origin,
  onToggleMap,
}: WorkshopCardProps) {
  const { workshop, distanceKm } = result;
  const mapDestination =
    workshop.lat !== null && workshop.lng !== null
      ? { lat: workshop.lat, lng: workshop.lng }
      : null;
  const websiteUrl = getSafeWebsiteUrl(workshop.site);

  return (
    <article className={`workshop-card workshop-card-tone-${index % 3}`}>
      <div className="workshop-card-art" aria-hidden="true">
        {distanceKm !== null && (
          <span className="distance-badge" title="Distância aproximada em linha reta">
            <MapPin size={14} />
            {formatDistance(distanceKm)} km
          </span>
        )}
        {index % 3 === 1 ? <Sparkles size={42} strokeWidth={1.4} /> : <span className="craft-seal">
          <MapPinned size={33} strokeWidth={1.45} />
        </span>}
      </div>

      {mapOpen && mapDestination && (
        <Suspense fallback={<div className="map-loading" role="status">Carregando mapa…</div>}>
          <WorkshopMap
            title={workshop.nomeAtelie}
            destination={mapDestination}
            origin={origin}
          />
        </Suspense>
      )}

      <div className="workshop-card-content">
        <div className="workshop-card-heading">
          <h3>{workshop.nomeAtelie}</h3>
          {workshop.destaque && <span className="featured-label">Em destaque</span>}
        </div>
        <span className="category-tag">{getCategoryLabel(workshop.categoria)}</span>
        <p className="workshop-detail">
          <MapPin size={17} aria-hidden="true" />
          <span>{workshop.endereco}</span>
        </p>
        <p className="workshop-detail">
          <Navigation size={16} aria-hidden="true" />
          <span>Referência: {workshop.pontoReferencia}</span>
        </p>
        {workshop.contato && <p className="workshop-contact">{workshop.contato}</p>}
        <div className="workshop-actions">
          <button
            className="button button-outline"
            type="button"
            onClick={onToggleMap}
            disabled={!mapDestination}
            aria-expanded={mapDestination ? mapOpen : undefined}
          >
            {mapOpen ? "Fechar mapa" : mapDestination ? "Ver no mapa" : "Mapa indisponível"}
          </button>
          <a
            className="text-link"
            href={getDirectionsUrl(workshop, origin)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Como chegar a ${workshop.nomeAtelie} (abre em nova aba)`}
          >
            Como chegar <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          {websiteUrl && (
            <a
              className="website-link"
              href={websiteUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Visitar o site de ${workshop.nomeAtelie} (abre em nova aba)`}
            >
              Site <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
        {distanceKm !== null && (
          <p className="sr-only">
            A aproximadamente {formatDistance(distanceKm)} quilômetros em linha reta do CEP informado.
          </p>
        )}
      </div>
    </article>
  );
}
