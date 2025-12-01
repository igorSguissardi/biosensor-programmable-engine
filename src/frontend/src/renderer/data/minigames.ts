export type MinigameDifficulty = "Iniciante" | "Intermediário" | "Avançado";

export interface Minigame {
  id: string;
  /**
   * ID real armazenado no backend (UUID). Opcional para fallback local.
   */
  backendId?: string;
  name: string;
  description: string;
  goal: string;
  duration: string;
  difficulty: MinigameDifficulty;
  focus: string[];
  recommendedSessions: number;
  status: "Disponível" | "Em breve" | "Beta";
}

export const minigamesCatalog: Minigame[] = [
  {
    id: "toupeira-luva",
    name: "Toupeira da Luva",
    description: "Cinco túneis mapeados nos dedos. Acerte as toupeiras no ritmo para treinar coordenação.",
    goal: "Estimular coordenação e pinça com resposta rápida",
    duration: "4-6 min",
    difficulty: "Iniciante",
    focus: ["Coordenação", "Tempo de reação", "Pinça"],
    recommendedSessions: 3,
    status: "Disponível",
  },
];
