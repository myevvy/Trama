export class CepInputError extends Error {}

export class CepNotFoundError extends Error {}

export class CepProviderError extends Error {}

export async function lookupCepAddress(cep, fetcher = fetch) {
  if (typeof cep !== "string" || cep.length > 16) {
    throw new CepInputError();
  }

  const digits = cep.replace(/\D/g, "");
  if (!/^(?!0{8})\d{8}$/.test(digits)) {
    throw new CepInputError();
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3_000);

  try {
    let response;
    try {
      response = await fetcher(`https://viacep.com.br/ws/${digits}/json/`, {
        signal: controller.signal,
      });
    } catch {
      throw new CepProviderError();
    }

    if (!response.ok) {
      throw new CepProviderError();
    }

    let address;
    try {
      address = await response.json();
    } catch {
      throw new CepProviderError();
    }

    if (address?.erro === true) {
      throw new CepNotFoundError();
    }

    if (
      typeof address?.localidade !== "string" ||
      typeof address?.uf !== "string"
    ) {
      throw new CepProviderError();
    }

    return {
      logradouro: typeof address.logradouro === "string" ? address.logradouro : "",
      bairro: typeof address.bairro === "string" ? address.bairro : "",
      localidade: address.localidade,
      uf: address.uf,
    };
  } finally {
    clearTimeout(timeout);
  }
}
