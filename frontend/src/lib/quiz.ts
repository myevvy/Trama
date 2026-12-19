import { categories, type CategoryId } from "../data/categories";
import type { QuizData } from "../types";

export interface QuizRanking {
  category: CategoryId;
  score: number;
}

export function calculateQuizRanking(
  quiz: QuizData,
  answers: Record<string, string>,
): QuizRanking[] {
  const scores = new Map<CategoryId, number>(categories.map(({ id }) => [id, 0]));
  const firstQuestion = quiz.perguntas[0];
  const firstOption = firstQuestion?.opcoes.find(({ id }) => id === answers[firstQuestion.id]);

  for (const question of quiz.perguntas) {
    const selected = question.opcoes.find(({ id }) => id === answers[question.id]);
    if (!selected) continue;

    for (const { id } of categories) {
      scores.set(id, (scores.get(id) ?? 0) + (selected.pontos[id] ?? 0));
    }
  }

  const priority = new Map(quiz.prioridade.map((category, index) => [category, index]));

  return categories
    .map(({ id }) => ({
      category: id,
      score: scores.get(id) ?? 0,
      firstQuestionScore: firstOption?.pontos[id] ?? 0,
    }))
    .sort(
      (left, right) =>
        right.score - left.score ||
        right.firstQuestionScore - left.firstQuestionScore ||
        (priority.get(left.category) ?? Number.MAX_SAFE_INTEGER) -
          (priority.get(right.category) ?? Number.MAX_SAFE_INTEGER),
    )
    .map(({ category, score }) => ({ category, score }));
}

export function getQuizResult(quiz: QuizData, category: CategoryId) {
  return quiz.resultados.find((result) => result.categoria === category);
}
