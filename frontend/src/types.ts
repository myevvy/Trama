import type { CategoryId } from "./data/categories";

export interface Workshop {
  id: string;
  nomeAtelie: string;
  categoria: CategoryId;
  endereco: string;
  cep: string;
  pontoReferencia: string;
  lat: number | null;
  lng: number | null;
  destaque?: boolean;
  ativo: boolean;
  contato?: string;
  site?: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface QuizOption {
  id: string;
  titulo: string;
  descricao: string;
  icone: string;
  pontos: Partial<Record<CategoryId, number>>;
}

export interface QuizQuestion {
  id: string;
  texto: string;
  opcoes: QuizOption[];
}

export interface QuizResult {
  categoria: CategoryId;
  titulo: string;
  descricao: string;
  etiquetas: string[];
}

export interface QuizData {
  perguntas: QuizQuestion[];
  resultados: QuizResult[];
  prioridade: CategoryId[];
}
