import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const catalogPath = resolve(root, "src/data/oficinas.json");
const minimumRequestInterval = 1_100;

const sleep = (milliseconds) => new Promise((resolvePromise) => setTimeout(resolvePromise, milliseconds));
let lastRequestAt = 0;

export function coordinatesFor(result, workshop) {
  const lat = Number(result?.lat);
  const lng = Number(result?.lon);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    throw new Error(`Nominatim não retornou coordenadas válidas para "${workshop.nomeAtelie}".`);
  }

  const returnedPostalCode = result.address?.postcode?.replace(/\D/g, "");
  if (returnedPostalCode && returnedPostalCode !== workshop.cep) {
    throw new Error(`O CEP do resultado não corresponde ao cadastro de "${workshop.nomeAtelie}".`);
  }

  return { lat, lng, displayName: result.display_name };
}

export function findPendingWorkshops(workshops) {
  if (!Array.isArray(workshops)) {
    throw new Error("oficinas.json precisa conter uma lista.");
  }

  const pending = [];
  for (const workshop of workshops) {
    if (!workshop || typeof workshop !== "object") {
      throw new Error("oficinas.json contém um registro inválido.");
    }

    const latMissing = !Object.hasOwn(workshop, "lat");
    const lngMissing = !Object.hasOwn(workshop, "lng");
    if ((latMissing && lngMissing) || (workshop.lat === null && workshop.lng === null)) {
      pending.push(workshop);
    } else if (latMissing || lngMissing || workshop.lat === null || workshop.lng === null) {
      throw new Error(`Latitude e longitude precisam estar ambas ausentes ou ambas preenchidas em "${workshop.nomeAtelie}".`);
    }
  }
  return pending;
}

export async function geocodeWorkshop(workshop, fetchImpl = fetch) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({
    format: "jsonv2",
    addressdetails: "1",
    limit: "1",
    countrycodes: "br",
    q: `${workshop.endereco}, Brasil`,
  }).toString();

  const wait = Math.max(0, minimumRequestInterval - (Date.now() - lastRequestAt));
  if (wait > 0) await sleep(wait);
  lastRequestAt = Date.now();

  const response = await fetchImpl(url, {
    headers: {
      "Accept-Language": "pt-BR",
      "User-Agent": "TramaWorkshopGeocoder/1.0 (https://github.com/myevvy/Trama)",
    },
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status === 429) {
    throw new Error("Nominatim limitou as consultas; aguarde antes de tentar novamente.");
  }
  if (!response.ok) {
    throw new Error(`Nominatim recusou a geocodificação de "${workshop.nomeAtelie}" (${response.status}).`);
  }
  const results = await response.json();
  if (!Array.isArray(results) || results.length === 0) {
    throw new Error(`Nominatim não encontrou um resultado para "${workshop.nomeAtelie}".`);
  }
  return coordinatesFor(results[0], workshop);
}

async function main() {
  const workshops = JSON.parse(await readFile(catalogPath, "utf8"));
  const pending = findPendingWorkshops(workshops);
  if (pending.length === 0) {
    console.log("Nenhuma oficina ativa precisa de geocodificação.");
    return;
  }

  for (const workshop of pending) {
    const coordinates = await geocodeWorkshop(workshop);
    workshop.lat = coordinates.lat;
    workshop.lng = coordinates.lng;
    console.log(`Coordenadas calculadas: ${workshop.id} — ${coordinates.displayName ?? "resultado sem endereço descritivo"}`);
  }

  await writeFile(catalogPath, `${JSON.stringify(workshops, null, 2)}\n`);
  console.log(`${pending.length} oficina(s) atualizada(s) em src/data/oficinas.json.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(`Geocodificação interrompida: ${error instanceof Error ? error.message : "erro desconhecido"}`);
    process.exitCode = 1;
  });
}
