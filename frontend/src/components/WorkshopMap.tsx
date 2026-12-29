import type { Coordinates } from "../types";

interface WorkshopMapProps {
  title: string;
  destination: Coordinates;
}

export default function WorkshopMap({ title, destination }: WorkshopMapProps) {
  const padding = 0.01;
  const bbox = [
    destination.lng - padding,
    destination.lat - padding,
    destination.lng + padding,
    destination.lat + padding,
  ].join(",");
  const mapUrl = new URL("https://www.openstreetmap.org/export/embed.html");
  mapUrl.searchParams.set("bbox", bbox);
  mapUrl.searchParams.set("layer", "mapnik");
  mapUrl.searchParams.set("marker", `${destination.lat},${destination.lng}`);

  return (
    <iframe
      className="workshop-map"
      title={`Mapa de ${title} no OpenStreetMap`}
      src={mapUrl.toString()}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
