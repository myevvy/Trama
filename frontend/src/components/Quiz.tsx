import {
  ArrowLeft,
  ArrowRight,
  Brush,
  Check,
  Copy,
  Hammer,
  Hand,
  Heart,
  Palette,
  RotateCcw,
  Scissors,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { getCategoryLabel, type CategoryId } from "../data/categories";
import quizJson from "../data/quiz.json";
import { calculateQuizRanking, getQuizResult } from "../lib/quiz";
import type { QuizData } from "../types";

const quiz = quizJson as QuizData;

const iconByName = {
  brush: Brush,
  hammer: Hammer,
  hand: Hand,
  heart: Heart,
  palette: Palette,
  scissors: Scissors,
  sparkles: Sparkles,
} as const;

interface QuizProps {
  activeWorkshopCategories: CategoryId[];
  initialResult: CategoryId | null;
  onSelectCategory: (category: CategoryId) => void;
}

export default function Quiz({
  activeWorkshopCategories,
  initialResult,
  onSelectCategory,
}: QuizProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [resultCategory, setResultCategory] = useState<CategoryId | null>(initialResult);
  const [copyMessage, setCopyMessage] = useState("");

  const question = quiz.perguntas[questionIndex];
  const selectedOption = question.opcoes.find(({ id }) => id === answers[question.id]);
  const ranking = resultCategory ? calculateQuizRanking(quiz, answers) : [];
  const preferredCategory = resultCategory ?? null;
  const availableCategory = ranking.find(({ category }) =>
    activeWorkshopCategories.includes(category),
  )?.category;
  const categoryForSearch = availableCategory ?? preferredCategory;
  const primaryResult = preferredCategory ? getQuizResult(quiz, preferredCategory) : undefined;
  const alternatives = Object.keys(answers).length > 0
    ? ranking
        .map(({ category }) => category)
        .filter((category) => category !== preferredCategory)
        .slice(0, 2)
    : [];

  function restartQuiz() {
    setQuestionIndex(0);
    setAnswers({});
    setResultCategory(null);
    setCopyMessage("");
    const url = new URL(window.location.href);
    url.searchParams.delete("resultado");
    window.history.replaceState({}, "", url);
  }

  function advance() {
    if (!selectedOption) return;

    if (questionIndex === quiz.perguntas.length - 1) {
      const finalAnswers = { ...answers, [question.id]: selectedOption.id };
      setAnswers(finalAnswers);
      setResultCategory(calculateQuizRanking(quiz, finalAnswers)[0].category);
      return;
    }

    setQuestionIndex((index) => Math.min(index + 1, quiz.perguntas.length - 1));
  }

  function goBack() {
    setQuestionIndex((index) => Math.max(index - 1, 0));
  }

  async function copyRecommendation() {
    if (!preferredCategory || !primaryResult) return;

    const url = new URL(window.location.href);
    url.searchParams.set("resultado", preferredCategory);
    const text = `${primaryResult.titulo}. ${primaryResult.descricao} ${url.toString()}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage("Recomendação e link copiados.");
    } catch (error) {
      setCopyMessage(
        error instanceof Error
          ? "Não foi possível copiar. Verifique a permissão da área de transferência."
          : "Não foi possível copiar a recomendação.",
      );
    }
  }

  if (resultCategory && primaryResult && categoryForSearch) {
    const isFallback = categoryForSearch !== resultCategory;

    return (
      <div className="quiz-result" aria-live="polite">
        <div className="result-art" aria-hidden="true">
          <div className="result-art-ring">
            {preferredCategory === "ceramica" ? (
              <span className="clay-vase" />
            ) : preferredCategory === "marcenaria" ? (
              <Hammer size={68} strokeWidth={1.4} />
            ) : preferredCategory === "bordado" || preferredCategory === "trico" ? (
              <Heart size={68} strokeWidth={1.4} />
            ) : preferredCategory === "pintura-em-tecido" ? (
              <Palette size={68} strokeWidth={1.4} />
            ) : preferredCategory === "macrame" ? (
              <Sparkles size={68} strokeWidth={1.4} />
            ) : preferredCategory === "costura-criativa" ? (
              <Scissors size={68} strokeWidth={1.4} />
            ) : (
              <Hand size={68} strokeWidth={1.4} />
            )}
          </div>
        </div>
        <div className="result-copy">
          <span className="eyebrow">Seu resultado · uma sugestão, não uma regra</span>
          <h3>{primaryResult.titulo}</h3>
          <p>{primaryResult.descricao}</p>
          {isFallback ? (
            <p className="availability-note" role="status">
              Ainda não há oficinas ativas de {getCategoryLabel(resultCategory)} no catálogo.
              {activeWorkshopCategories.length > 0
                ? ` A próxima categoria com oficinas disponíveis é ${getCategoryLabel(categoryForSearch)}.`
                : " O catálogo está em curadoria; você também pode explorar qualquer categoria."}
            </p>
          ) : activeWorkshopCategories.length === 0 ? (
            <p className="availability-note" role="status">
              O catálogo de oficinas está em curadoria. Sua sugestão continua válida e as oficinas
              aparecerão aqui quando forem verificadas.
            </p>
          ) : null}
          <ul className="result-tags" aria-label="Características desta sugestão">
            {primaryResult.etiquetas.map((tag) => <li key={tag}>{tag}</li>)}
          </ul>

          {alternatives.length > 0 && (
            <div className="related-results">
              <span>Também combinam com você:</span>
              <ul>
                {alternatives.map((category) => (
                  <li key={category}>{getCategoryLabel(category)}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="result-actions">
            <button
              className="button button-primary"
              type="button"
              onClick={() => onSelectCategory(categoryForSearch)}
            >
              Ver oficinas de {getCategoryLabel(categoryForSearch)}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button className="button button-outline" type="button" onClick={restartQuiz}>
              Refazer o quiz <RotateCcw size={16} aria-hidden="true" />
            </button>
            <button className="button button-text" type="button" onClick={copyRecommendation}>
              <Copy size={16} aria-hidden="true" />
              Copiar resultado
            </button>
          </div>
          <p className="copy-status" role="status" aria-live="polite">{copyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-panel">
      <div className="quiz-progress-row">
        <span className="eyebrow" aria-live="polite">
          Pergunta {questionIndex + 1} de {quiz.perguntas.length}
        </span>
        <div
          className="quiz-progress"
          role="progressbar"
          aria-label="Progresso do quiz"
          aria-valuemin={1}
          aria-valuemax={quiz.perguntas.length}
          aria-valuenow={questionIndex + 1}
          aria-valuetext={`Pergunta ${questionIndex + 1} de ${quiz.perguntas.length}`}
        >
          {quiz.perguntas.map((step, index) => (
            <span
              key={step.id}
              className={index <= questionIndex ? "is-complete" : ""}
              aria-hidden="true"
            />
          ))}
        </div>
        {(questionIndex > 0 || Object.keys(answers).length > 0) && (
          <button className="text-link quiz-restart" type="button" onClick={restartQuiz}>
            Recomeçar
          </button>
        )}
      </div>

      <fieldset className="quiz-question">
        <legend>{question.texto}</legend>
        <div className="quiz-options">
          {question.opcoes.map((option) => {
            const Icon = iconByName[option.icone as keyof typeof iconByName] ?? Hand;
            const isSelected = answers[question.id] === option.id;

            return (
              <label
                key={option.id}
                className={`quiz-option${isSelected ? " is-selected" : ""}`}
              >
                <input
                  type="radio"
                  name={question.id}
                  value={option.id}
                  checked={isSelected}
                  onChange={() =>
                    setAnswers((current) => ({ ...current, [question.id]: option.id }))
                  }
                />
                <span className="quiz-option-icon" aria-hidden="true"><Icon size={22} /></span>
                <span className="quiz-option-copy">
                  <strong>{option.titulo}</strong>
                  <span>{option.descricao}</span>
                </span>
                {isSelected && <Check className="quiz-option-check" size={20} aria-hidden="true" />}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="quiz-controls">
        {questionIndex > 0 ? (
          <button className="button button-outline" type="button" onClick={goBack}>
            <ArrowLeft size={16} aria-hidden="true" /> Voltar
          </button>
        ) : <span />}
        <button className="button button-primary" type="button" disabled={!selectedOption} onClick={advance}>
          {questionIndex === quiz.perguntas.length - 1 ? "Ver resultado" : "Próxima pergunta"}
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
