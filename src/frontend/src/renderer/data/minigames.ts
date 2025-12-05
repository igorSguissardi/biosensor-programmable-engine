export type MinigameDifficulty = "Iniciante" | "Intermediário" | "Avançado";

export interface Minigame {
  id: string;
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
  {
    id: "finger-hero",
    name: "Finger Hero",
    description: "Toque as notas no ritmo da música para treinar coordenação motora e precisão.",
    goal: "Estimular coordenação e tempo de reação com ritmo musical",
    duration: "3-5 min",
    difficulty: "Iniciante",
    focus: ["Coordenação", "Tempo de reação", "Precisão"],
    recommendedSessions: 3,
    status: "Disponível",
  },
];
