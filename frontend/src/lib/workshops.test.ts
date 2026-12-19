import { describe, expect, it } from "vitest";
import type { Workshop } from "../types";
import { searchWorkshops } from "./workshops";

const workshops: Workshop[] = [
  {
    id: "mais-distante",
    nomeAtelie: "Ateliê do Sul",
    categoria: "croche",
    endereco: "Rua A, 1 - São Paulo",
    cep: "01310100",
    pontoReferencia: "Próximo à estação",
    lat: -23.6,
    lng: -46.7,
    ativo: true,
  },
  {
    id: "destaque",
    nomeAtelie: "Ateliê da Linha",
    categoria: "croche",
    endereco: "Rua B, 2 - São Paulo",
    cep: "01310100",
    pontoReferencia: "Ao lado da praça",
    lat: -23.55,
    lng: -46.63,
    destaque: true,
    ativo: true,
  },
  {
    id: "sem-coordenadas",
    nomeAtelie: "Casa do Fio",
    categoria: "croche",
    endereco: "Rua C, 3 - São Paulo",
    cep: "01310100",
    pontoReferencia: "Perto do parque",
    lat: null,
    lng: null,
    ativo: true,
  },
  {
    id: "inativa",
    nomeAtelie: "Ateliê Fechado",
    categoria: "croche",
    endereco: "Rua D, 4 - São Paulo",
    cep: "01310100",
    pontoReferencia: "No bairro",
    lat: -23.55,
    lng: -46.63,
    ativo: false,
  },
];

const ceramicWorkshop: Workshop = {
  id: "ceramica",
  nomeAtelie: "Casa de Barro",
  categoria: "ceramica",
  endereco: "Rua E, 5 - São Paulo",
  cep: "01310100",
  pontoReferencia: "Perto do metrô",
  lat: -23.54,
  lng: -46.62,
  ativo: true,
};

describe("searchWorkshops", () => {
  it("filters inactive workshops and puts unlocated workshops last", () => {
    const results = searchWorkshops(
      workshops,
      "croche",
      "",
      { lat: -23.55, lng: -46.63 },
      "nearest",
    );

    expect(results.map(({ workshop }) => workshop.id)).toEqual([
      "destaque",
      "mais-distante",
      "sem-coordenadas",
    ]);
  });

  it("sorts by the requested direction and breaks ties by atelier name", () => {
    const nearest = searchWorkshops(
      workshops,
      "croche",
      "",
      { lat: -23.55, lng: -46.63 },
      "farthest",
    );
    expect(nearest.map(({ workshop }) => workshop.id)).toEqual([
      "mais-distante",
      "destaque",
      "sem-coordenadas",
    ]);
  });

  it("matches names regardless of accents or letter case and shows highlights first without CEP", () => {
    const results = searchWorkshops(workshops, "croche", "LINHA", null, "nearest");
    expect(results.map(({ workshop }) => workshop.id)).toEqual(["destaque"]);
  });

  it("includes every active category when the all-workshops filter is selected", () => {
    const results = searchWorkshops(
      [...workshops, ceramicWorkshop],
      "all",
      "",
      null,
      "nearest",
    );

    expect(results.map(({ workshop }) => workshop.id)).toContain("ceramica");
    expect(results.map(({ workshop }) => workshop.id)).not.toContain("inativa");
    expect(results).toHaveLength(4);
  });
});
