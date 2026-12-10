import { describe, expect, it } from "vitest";
import quizJson from "../data/quiz.json";
import type { QuizData } from "../types";
import { categories } from "../data/categories";
import { calculateQuizRanking } from "./quiz";

const quiz = quizJson as QuizData;

describe("quiz scoring", () => {
  it("includes a result path to every category", () => {
    const reachable = new Set(
      quiz.perguntas.flatMap((question) =>
        question.opcoes.flatMap((option) =>
          Object.entries(option.pontos)
            .filter(([, points]) => points > 0)
            .map(([category]) => category),
        ),
      ),
    );

    expect(reachable).toEqual(new Set(categories.map(({ id }) => id)));
  });

  it("uses the first answer to break a score tie, then the configured priority", () => {
    const tiedQuiz: QuizData = {
      perguntas: [
        {
          id: "material",
          texto: "Material?",
          opcoes: [
            { id: "a", titulo: "A", descricao: "A", icone: "hand", pontos: { ceramica: 1 } },
            { id: "b", titulo: "B", descricao: "B", icone: "hand", pontos: { croche: 1 } },
            { id: "c", titulo: "C", descricao: "C", icone: "hand", pontos: {} },
            { id: "d", titulo: "D", descricao: "D", icone: "hand", pontos: {} },
          ],
        },
        {
          id: "ritmo",
          texto: "Ritmo?",
          opcoes: [
            { id: "ab", titulo: "AB", descricao: "AB", icone: "hand", pontos: { ceramica: 1, croche: 1 } },
            { id: "c", titulo: "C", descricao: "C", icone: "hand", pontos: {} },
            { id: "d", titulo: "D", descricao: "D", icone: "hand", pontos: {} },
            { id: "e", titulo: "E", descricao: "E", icone: "hand", pontos: {} },
          ],
        },
      ],
      resultados: [],
      prioridade: ["croche", "ceramica", "trico", "bordado", "costura-criativa", "marcenaria", "pintura-em-tecido", "macrame"],
    };

    expect(calculateQuizRanking(tiedQuiz, { material: "a", ritmo: "ab" })[0].category).toBe("ceramica");
    expect(calculateQuizRanking(tiedQuiz, { ritmo: "ab" })[0].category).toBe("croche");
  });
});
