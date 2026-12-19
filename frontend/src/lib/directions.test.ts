import { describe, expect, it } from "vitest";
import type { Workshop } from "../types";
import { getGoogleMapsDirectionsUrl } from "./directions";

const workshop: Workshop = {
  id: "atelier-teste",
  nomeAtelie: "Ateliê de teste",
  categoria: "croche",
  endereco: "Rua de teste, 10 - São Paulo - SP",
  cep: "01001000",
  pontoReferencia: "Próximo à estação",
  lat: -23.55,
  lng: -46.63,
  ativo: true,
};

describe("getGoogleMapsDirectionsUrl", () => {
  it("includes the provided origin and workshop coordinates", () => {
    const url = new URL(
      getGoogleMapsDirectionsUrl(workshop, { lat: -23.6, lng: -46.7 }),
    );

    expect(url.origin).toBe("https://www.google.com");
    expect(url.pathname).toBe("/maps/dir/");
    expect(url.searchParams.get("api")).toBe("1");
    expect(url.searchParams.get("origin")).toBe("-23.6,-46.7");
    expect(url.searchParams.get("destination")).toBe("-23.55,-46.63");
    expect(url.searchParams.get("travelmode")).toBe("driving");
  });

  it("uses the address if coordinates are not available and leaves origin unset", () => {
    const withoutCoordinates = { ...workshop, lat: null, lng: null };
    const url = new URL(getGoogleMapsDirectionsUrl(withoutCoordinates, null));

    expect(url.searchParams.has("origin")).toBe(false);
    expect(url.searchParams.get("destination")).toBe(
      "Rua de teste, 10 - São Paulo - SP, 01001000",
    );
  });
});
