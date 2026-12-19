import assert from "node:assert/strict";
import test from "node:test";
import { coordinatesFor, findPendingWorkshops, geocodeWorkshop } from "./geocode-workshops.mjs";

const workshop = {
  id: "atelier-teste",
  nomeAtelie: "Ateliê de teste",
  endereco: "Rua de teste, 10 - São Paulo - SP",
  cep: "01001000",
};

test("geocodifica endereço com Nominatim e normaliza lat/lon para lat/lng", async () => {
  let requestUrl;
  let requestOptions;
  const coordinates = await geocodeWorkshop(workshop, async (url, options) => {
    requestUrl = new URL(url);
    requestOptions = options;
    return Response.json([
      {
        lat: "-23.5505",
        lon: "-46.6333",
        display_name: "Rua de teste, São Paulo, Brasil",
        address: { postcode: "01001-000" },
      },
    ]);
  });

  assert.equal(requestUrl.pathname, "/search");
  assert.equal(requestUrl.searchParams.get("format"), "jsonv2");
  assert.equal(requestUrl.searchParams.get("countrycodes"), "br");
  assert.match(requestUrl.searchParams.get("q"), /Rua de teste/);
  assert.doesNotMatch(requestUrl.searchParams.get("q"), /CEP/);
  assert.match(requestOptions.headers["User-Agent"], /TramaWorkshopGeocoder/);
  assert.deepEqual(coordinates, {
    lat: -23.5505,
    lng: -46.6333,
    displayName: "Rua de teste, São Paulo, Brasil",
  });
});

test("rejeita CEP divergente ou coordenadas fora dos limites", () => {
  assert.throws(
    () =>
      coordinatesFor(
        {
          lat: "-23.5",
          lon: "-46.6",
          address: { postcode: "20000-000" },
        },
        workshop,
      ),
    /CEP do resultado não corresponde/,
  );
  assert.throws(
    () => coordinatesFor({ lat: "0", lon: "181" }, workshop),
    /coordenadas válidas/,
  );
});

test("encontra oficinas sem coordenadas e rejeita pares incompletos", () => {
  const withoutCoordinates = { ...workshop };
  const nullCoordinates = { ...workshop, lat: null, lng: null };
  const geocoded = { ...workshop, lat: -23.5, lng: -46.6 };

  assert.deepEqual(findPendingWorkshops([withoutCoordinates, nullCoordinates, geocoded]), [
    withoutCoordinates,
    nullCoordinates,
  ]);
  assert.throws(
    () => findPendingWorkshops([{ ...workshop, lat: -23.5 }]),
    /ambas ausentes ou ambas preenchidas/,
  );
});
