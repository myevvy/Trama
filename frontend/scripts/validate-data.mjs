import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

function readJson(path) {
  try {
    return JSON.parse(readFileSync(resolve(root, path), "utf8"));
  } catch (error) {
    const reason = error instanceof Error ? error.message : "erro desconhecido";
    errors.push(`${path}: não foi possível ler o JSON (${reason}).`);
    return null;
  }
}

const categorySource = readFileSync(resolve(root, "src/data/categories.ts"), "utf8");
const categoryIds = [...categorySource.matchAll(/\bid:\s*"([^"]+)"/g)].map((match) => match[1]);
const categorySet = new Set(categoryIds);
const workshops = readJson("src/data/oficinas.json");
const quiz = readJson("src/data/quiz.json");
const coordinateCorrections = [];

if (categoryIds.length === 0 || categorySet.size !== categoryIds.length) {
  errors.push("categories.ts: IDs ausentes ou duplicados.");
}

if (!Array.isArray(workshops)) {
  errors.push("oficinas.json: o conteúdo precisa ser uma lista.");
} else {
  const workshopIds = new Set();
  for (const [index, workshop] of workshops.entries()) {
    const label = `oficinas.json[${index}]`;
    if (!workshop || typeof workshop !== "object") {
      errors.push(`${label}: registro inválido.`);
      continue;
    }
    if (!workshop.id || workshopIds.has(workshop.id)) errors.push(`${label}: ID ausente ou duplicado.`);
    workshopIds.add(workshop.id);
    for (const field of ["nomeAtelie", "endereco", "pontoReferencia"]) {
      if (typeof workshop[field] !== "string" || !workshop[field].trim()) {
        errors.push(`${label}: campo obrigatório "${field}" ausente.`);
      }
    }
    if (!categorySet.has(workshop.categoria)) errors.push(`${label}: categoria desconhecida.`);
    if (typeof workshop.ativo !== "boolean") errors.push(`${label}: "ativo" precisa ser booleano.`);
    if (typeof workshop.cep !== "string" || !/^\d{8}$/.test(workshop.cep)) {
      errors.push(`${label}: CEP deve ter 8 dígitos, sem hífen.`);
    } else {
      const cep = Number(workshop.cep);
      if (!((cep >= 1000000 && cep <= 5999999) || (cep >= 8000000 && cep <= 8499999))) {
        errors.push(`${label}: CEP fora das faixas do município de São Paulo.`);
      }
    }
    const hasLat = typeof workshop.lat === "number" && Number.isFinite(workshop.lat);
    const hasLng = typeof workshop.lng === "number" && Number.isFinite(workshop.lng);
    const coordinatesAreNull =
      (workshop.lat === null && workshop.lng === null) ||
      (workshop.lat === undefined && workshop.lng === undefined);
    if (!coordinatesAreNull && !(hasLat && hasLng)) {
      errors.push(`${label}: latitude e longitude devem estar ambas ausentes, ser ambas nulas ou números válidos.`);
    }
    if (
      hasLat &&
      hasLng &&
      (workshop.lat < -90 || workshop.lat > 90 || workshop.lng < -180 || workshop.lng > 180)
    ) {
      errors.push(`${label}: coordenadas fora dos limites geográficos.`);
    }
    if (workshop.ativo && coordinatesAreNull) {
      coordinateCorrections.push(`${workshop.id}: ${workshop.nomeAtelie}`);
    }
    if (workshop.destaque !== undefined && typeof workshop.destaque !== "boolean") {
      errors.push(`${label}: "destaque" precisa ser booleano.`);
    }
    if (workshop.site !== undefined) {
      let siteIsValid = false;
      if (typeof workshop.site === "string") {
        try {
          const siteUrl = new URL(workshop.site);
          siteIsValid =
            (siteUrl.protocol === "https:" || siteUrl.protocol === "http:") &&
            !siteUrl.username &&
            !siteUrl.password;
        } catch {
          siteIsValid = false;
        }
      }
      if (!siteIsValid) errors.push(`${label}: "site" precisa ser uma URL HTTP(S) válida.`);
    }
  }
}

if (!quiz || !Array.isArray(quiz.perguntas) || quiz.perguntas.length !== 5) {
  errors.push("quiz.json: deve conter exatamente 5 perguntas.");
} else {
  const questionIds = new Set();
  const reachable = new Set();
  for (const [questionIndex, question] of quiz.perguntas.entries()) {
    if (!question || typeof question !== "object") {
      errors.push(`quiz.json: pergunta ${questionIndex + 1} inválida.`);
      continue;
    }
    if (!question.id || questionIds.has(question.id)) {
      errors.push(`quiz.json: ID ausente ou duplicado na pergunta ${questionIndex + 1}.`);
    }
    questionIds.add(question.id);
    if (!question.texto || !Array.isArray(question.opcoes) || question.opcoes.length !== 4) {
      errors.push(`quiz.json: cada pergunta deve ter texto e exatamente 4 opções.`);
      continue;
    }
    const optionIds = new Set();
    for (const option of question.opcoes) {
      if (!option || typeof option !== "object") {
        errors.push(`quiz.json: opção inválida na pergunta "${question.id}".`);
        continue;
      }
      if (!option.id || optionIds.has(option.id) || !option.titulo || !option.descricao || !option.icone) {
        errors.push(`quiz.json: opção inválida ou duplicada na pergunta "${question.id}".`);
      }
      optionIds.add(option.id);
      if (!option.pontos || typeof option.pontos !== "object" || Array.isArray(option.pontos)) {
        errors.push(`quiz.json: pontos inválidos na opção "${option.id}".`);
        continue;
      }
      for (const [category, points] of Object.entries(option.pontos ?? {})) {
        if (!categorySet.has(category)) errors.push(`quiz.json: categoria desconhecida "${category}".`);
        if (!Number.isInteger(points) || points < 0 || points > 3) {
          errors.push(`quiz.json: pontuação de "${category}" deve ser um inteiro entre 0 e 3.`);
        }
        if (points > 0) reachable.add(category);
      }
    }
  }

  const resultCategories = new Set();
  if (!Array.isArray(quiz.resultados)) {
    errors.push("quiz.json: resultados deve ser uma lista.");
  } else {
    for (const result of quiz.resultados) {
      if (!result || typeof result !== "object") {
        errors.push("quiz.json: resultado inválido.");
        continue;
      }
      resultCategories.add(result.categoria);
      if (
        !result.titulo ||
        !result.descricao ||
        !Array.isArray(result.etiquetas) ||
        result.etiquetas.some((tag) => typeof tag !== "string" || !tag.trim())
      ) {
        errors.push(`quiz.json: resultado inválido para "${result.categoria}".`);
      }
    }
  }
  if (resultCategories.size !== categorySet.size || [...categorySet].some((id) => !resultCategories.has(id))) {
    errors.push("quiz.json: deve haver exatamente um resultado para cada categoria.");
  }
  if (
    !Array.isArray(quiz.prioridade) ||
    quiz.prioridade.length !== categorySet.size ||
    new Set(quiz.prioridade).size !== categorySet.size
  ) {
    errors.push("quiz.json: prioridade deve listar cada categoria uma única vez.");
  }
  for (const category of categorySet) {
    if (!reachable.has(category)) errors.push(`quiz.json: nenhuma opção alcança a categoria "${category}".`);
    if (!quiz.prioridade?.includes?.(category)) errors.push(`quiz.json: categoria "${category}" sem prioridade.`);
  }
}

if (errors.length > 0) {
  console.error(`Validação de dados falhou (${errors.length} problema(s)):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Dados válidos: ${workshops.length} oficina(s), ${quiz.perguntas.length} perguntas e ${categoryIds.length} categorias.`);
  if (coordinateCorrections.length > 0) {
    console.warn("Oficinas ativas sem coordenadas — revisar para habilitar distância e mapa:");
    for (const workshop of coordinateCorrections) console.warn(`- ${workshop}`);
  }
}
