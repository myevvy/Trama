import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CepInputError,
  CepNotFoundError,
  lookupCepAddress,
} from "../src/lib/cep.js";
import { handleCepRequest } from "../src/lib/cep-handler.js";

describe("lookupCepAddress", () => {
  it("normalizes the CEP and returns only the address fields used by the app", async () => {
    let requestedUrl;
    const address = await lookupCepAddress(
      "01310-100",
      async (url) => {
        requestedUrl = url;
        return new Response(JSON.stringify({
          logradouro: "Avenida Paulista",
          bairro: "Bela Vista",
          localidade: "São Paulo",
          uf: "SP",
          complemento: "ignored",
        }));
      },
    );

    assert.equal(requestedUrl, "https://viacep.com.br/ws/01310100/json/");
    assert.deepEqual(address, {
      logradouro: "Avenida Paulista",
      bairro: "Bela Vista",
      localidade: "São Paulo",
      uf: "SP",
    });
  });

  it("rejects malformed or unknown CEPs", async () => {
    await assert.rejects(lookupCepAddress("123"), CepInputError);
    await assert.rejects(
      lookupCepAddress("00000-000"),
      CepInputError,
    );
    await assert.rejects(
      lookupCepAddress("01310100", async () => new Response('{"erro":true}')),
      CepNotFoundError,
    );
  });
});

describe("handleCepRequest", () => {
  it("returns status-specific responses without caching the CEP", async () => {
    const result = await handleCepRequest(
      { json: async () => ({ cep: "01310100" }) },
      async () => { throw new CepNotFoundError(); },
    );

    assert.equal(result.status, 404);
    assert.deepEqual(result.jsonBody, { error: "CEP_NOT_FOUND" });
    assert.equal(result.headers["Cache-Control"], "no-store");
  });

  it("rejects malformed JSON requests", async () => {
    const result = await handleCepRequest({
      json: async () => { throw new SyntaxError("invalid JSON"); },
    });

    assert.equal(result.status, 400);
    assert.deepEqual(result.jsonBody, { error: "INVALID_REQUEST" });
  });
});
