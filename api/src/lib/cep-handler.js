import {
  CepInputError,
  CepNotFoundError,
  CepProviderError,
  lookupCepAddress,
} from "./cep.js";

function response(status, jsonBody) {
  return {
    status,
    jsonBody,
    headers: { "Cache-Control": "no-store" },
  };
}

export async function handleCepRequest(request, lookup = lookupCepAddress) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return response(400, { error: "INVALID_REQUEST" });
  }

  try {
    const address = await lookup(payload?.cep);
    return response(200, address);
  } catch (error) {
    if (error instanceof CepInputError) {
      return response(400, { error: "INVALID_CEP" });
    }
    if (error instanceof CepNotFoundError) {
      return response(404, { error: "CEP_NOT_FOUND" });
    }
    if (error instanceof CepProviderError) {
      return response(502, { error: "CEP_PROVIDER_UNAVAILABLE" });
    }
    throw error;
  }
}
