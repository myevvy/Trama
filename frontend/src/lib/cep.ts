import type { Coordinates } from "../types";

export type CepValidation =
  | { valid: true; digits: string }
  | { valid: false; message: string };

export class CepNotFoundError extends Error {
  constructor() {
    super("Não encontramos esse CEP.");
    this.name = "CepNotFoundError";
  }
}

export class GeocodingError extends Error {
  constructor(message = "Não foi possível calcular a distância agora.") {
    super(message);
    this.name = "GeocodingError";
  }
}

export function normalizeCep(value: string): string {
  return value.replace(/\D/g, "").slice(0, 8);
}

export function formatCep(value: string): string {
  const digits = normalizeCep(value);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

export function validateCep(value: string): CepValidation {
  const digits = normalizeCep(value);

  if (digits.length !== 8) {
    return { valid: false, message: "Digite um CEP com 8 números." };
  }

  if (/^0{8}$/.test(digits)) {
    return { valid: false, message: "Digite um CEP válido." };
  }

  return { valid: true, digits };
}

export function isSaoPauloCapitalCep(cep: string): boolean {
  const digits = normalizeCep(cep);
  if (digits.length !== 8) return false;

  const value = Number(digits);
  return (
    (value >= 1_000_000 && value <= 5_999_999) ||
    (value >= 8_000_000 && value <= 8_499_999)
  );
}

interface ViaCepResponse {
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
}

interface NominatimResult {
  lat?: string;
  lon?: string;
}

let nominatimQueue: Promise<void> = Promise.resolve();
let lastNominatimRequestAt = 0;

async function fetchNominatim(
  url: URL,
  signal: AbortSignal,
  fetcher: typeof fetch,
): Promise<Response> {
  const request = nominatimQueue.then(async () => {
    const wait = Math.max(0, 1_100 - (Date.now() - lastNominatimRequestAt));
    if (wait > 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, wait));
    }
    lastNominatimRequestAt = Date.now();
    return fetcher(url, {
      signal,
      referrerPolicy: "strict-origin-when-cross-origin",
    });
  });
  nominatimQueue = request.then(
    () => undefined,
    () => undefined,
  );
  return request;
}

export async function lookupCepCoordinates(
  cep: string,
  fetcher: typeof fetch = fetch,
  requestSignal?: AbortSignal,
): Promise<{ coordinates: Coordinates; isOutsideCoverage: boolean }> {
  const validation = validateCep(cep);
  if (!validation.valid) throw new GeocodingError(validation.message);

  const controller = new AbortController();
  const abortRequest = () => controller.abort();
  if (requestSignal?.aborted) {
    controller.abort();
  } else {
    requestSignal?.addEventListener("abort", abortRequest, { once: true });
  }
  const timeout = setTimeout(() => controller.abort(), 8_000);

  try {
    let addressResponse: Response;
    try {
      addressResponse = await fetcher("/api/cep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cep: validation.digits }),
        signal: controller.signal,
      });
    } catch (error) {
      throw new GeocodingError(
        error instanceof Error && error.name === "AbortError"
          ? "A consulta do CEP demorou demais. Tente novamente."
          : "Não foi possível consultar o serviço de CEP. Tente novamente.",
      );
    }

    if (addressResponse.status === 404) {
      try {
        const errorResponse = (await addressResponse.json()) as { error?: string };
        if (errorResponse.error === "CEP_NOT_FOUND") throw new CepNotFoundError();
      } catch (error) {
        if (error instanceof CepNotFoundError) throw error;
      }
      throw new GeocodingError("O serviço de CEP está indisponível.");
    }
    if (!addressResponse.ok) throw new GeocodingError("O serviço de CEP está indisponível.");

    let address: ViaCepResponse;
    try {
      address = (await addressResponse.json()) as ViaCepResponse;
    } catch {
      throw new GeocodingError("O serviço de CEP retornou uma resposta inválida.");
    }

    const nominatimUrl = new URL("https://nominatim.openstreetmap.org/search");
    const nominatimParams = new URLSearchParams({
      country: "Brazil",
      countrycodes: "br",
      format: "jsonv2",
      limit: "1",
      "accept-language": "pt-BR",
      postalcode: validation.digits,
    });
    if (address.logradouro?.trim()) {
      nominatimParams.set("street", address.logradouro.trim());
    }
    if (address.localidade?.trim()) {
      nominatimParams.set("city", address.localidade.trim());
    }
    if (address.uf?.trim()) {
      nominatimParams.set("state", address.uf.trim());
    }
    nominatimUrl.search = nominatimParams.toString();

    let locationResponse: Response;
    try {
      locationResponse = await fetchNominatim(nominatimUrl, controller.signal, fetcher);
    } catch (error) {
      throw new GeocodingError(
        error instanceof Error && error.name === "AbortError"
          ? "A busca da localização demorou demais. Tente novamente."
          : "Não foi possível localizar esse CEP no mapa.",
      );
    }

    if (!locationResponse.ok) {
      throw new GeocodingError("O serviço de localização está indisponível.");
    }

    let locations: NominatimResult[];
    try {
      locations = (await locationResponse.json()) as NominatimResult[];
    } catch {
      throw new GeocodingError("O serviço de localização retornou uma resposta inválida.");
    }

    const location = locations[0];
    const lat = Number(location?.lat);
    const lng = Number(location?.lon);

    if (
      !location ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      throw new GeocodingError(
        "O CEP foi encontrado, mas não conseguimos localizar as coordenadas dele no mapa.",
      );
    }

    return {
      coordinates: { lat, lng },
      isOutsideCoverage:
        address.uf?.toUpperCase() !== "SP" ||
        address.localidade?.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase() !== "sao paulo" ||
        !isSaoPauloCapitalCep(validation.digits),
    };
  } finally {
    clearTimeout(timeout);
    requestSignal?.removeEventListener("abort", abortRequest);
  }
}
