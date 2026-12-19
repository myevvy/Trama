import type { Coordinates, Workshop } from "../types";

export function getGoogleMapsDirectionsUrl(
  workshop: Workshop,
  origin: Coordinates | null,
): string {
  const destination =
    workshop.lat !== null && workshop.lng !== null
      ? `${workshop.lat},${workshop.lng}`
      : `${workshop.endereco}, ${workshop.cep}`;
  const url = new URL("https://www.google.com/maps/dir/");

  url.searchParams.set("api", "1");
  url.searchParams.set("destination", destination);
  url.searchParams.set("travelmode", "driving");
  if (origin) url.searchParams.set("origin", `${origin.lat},${origin.lng}`);

  return url.toString();
}
