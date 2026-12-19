export const categories = [
  { id: "ceramica", label: "Cerâmica", description: "Barro, formas e peças para casa." },
  { id: "croche", label: "Crochê", description: "Fios, pontos e criações têxteis." },
  { id: "trico", label: "Tricô", description: "Agulhas, fios e peças aconchegantes." },
  { id: "bordado", label: "Bordado", description: "Linhas que desenham sobre o tecido." },
  { id: "costura-criativa", label: "Costura criativa", description: "Tecidos transformados em peças únicas." },
  { id: "marcenaria", label: "Marcenaria", description: "Madeira, ferramentas e construção." },
  { id: "pintura-em-tecido", label: "Pintura em tecido", description: "Cores e desenhos feitos à mão." },
  { id: "macrame", label: "Macramê", description: "Nós e tramas decorativas." },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export function getCategoryLabel(categoryId: CategoryId): string {
  return categories.find(({ id }) => id === categoryId)?.label ?? categoryId;
}
