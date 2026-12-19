import { describe, expect, it, vi } from "vitest";
import {
  formatCep,
  isSaoPauloCapitalCep,
  lookupCepCoordinates,
  normalizeCep,
  validateCep,
} from "./cep";

describe("CEP helpers", () => {
  it("normalizes and formats digits while limiting input to eight numbers", () => {
    expect(normalizeCep("01310-100x")).toBe("01310100");
    expect(formatCep("01310100")).toBe("01310-100");
  });

  it("validates eight non-zero digits", () => {
    expect(validateCep("01310-100")).toEqual({ valid: true, digits: "01310100" });
    expect(validateCep("01310")).toMatchObject({ valid: false });
    expect(validateCep("00000-000")).toMatchObject({ valid: false });
  });

  it("recognizes only the São Paulo capital CEP ranges", () => {
    expect(isSaoPauloCapitalCep("01000000")).toBe(true);
    expect(isSaoPauloCapitalCep("08499999")).toBe(true);
    expect(isSaoPauloCapitalCep("06000000")).toBe(false);
    expect(isSaoPauloCapitalCep("08500000")).toBe(false);
  });

  it("resolves coordinates from the CEP and location services when requested", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            logradouro: "Avenida Paulista",
            bairro: "Bela Vista",
            localidade: "São Paulo",
            uf: "SP",
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify([{ lat: "-23.55", lon: "-46.63" }]), { status: 200 }),
      );

    const first = await lookupCepCoordinates("01310100", fetcher);
    expect(first).toEqual({
      coordinates: { lat: -23.55, lng: -46.63 },
      isOutsideCoverage: false,
    });
    expect(fetcher).toHaveBeenCalledTimes(2);
    const locationUrl = new URL(String(fetcher.mock.calls[1][0]));
    expect(locationUrl.searchParams.get("street")).toBe("Avenida Paulista");
    expect(locationUrl.searchParams.get("city")).toBe("São Paulo");
    expect(locationUrl.searchParams.get("postalcode")).toBe("01310100");
  });

  it("reports a missing map location without treating a ViaCEP result as an invalid CEP", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ logradouro: "Rua A", localidade: "São Paulo", uf: "SP" }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify([]), { status: 200 }));

    await expect(lookupCepCoordinates("01310100", fetcher)).rejects.toThrow(
      "O CEP foi encontrado, mas não conseguimos localizar as coordenadas dele no mapa.",
    );
  });
});
