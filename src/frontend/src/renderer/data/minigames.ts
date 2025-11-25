export type MinigameDifficulty = "Iniciante" | "Intermediário" | "Avançado";

export interface Minigame {
  id: string;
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
    id: "pegada-precisa",
    name: "Pegada Precisa",
    description: "Feche a mão com a força indicada e mantenha a estabilidade por alguns segundos.",
    goal: "Trabalhar força e controle de pressão dos dedos",
    duration: "5-7 min",
    difficulty: "Intermediário",
    focus: ["Força", "Propriocepção", "Coordenação fina"],
    recommendedSessions: 3,
    status: "Disponível",
  },
  {
    id: "alvo-rapido",
    name: "Alvo Rápido",
    description: "Toque virtualmente os alvos que aparecem, usando os dedos corretos no tempo certo.",
    goal: "Melhorar velocidade de reação e agilidade digital",
    duration: "4-6 min",
    difficulty: "Iniciante",
    focus: ["Agilidade", "Tempo de reação", "Coordenação olho-mão"],
    recommendedSessions: 2,
    status: "Disponível",
  },
  {
    id: "sequencia-memoria",
    name: "Sequência de Memória",
    description: "Repita sequências de fechamento de dedos que vão ficando mais longas.",
    goal: "Trabalhar memória motora e planejamento de movimento",
    duration: "6-8 min",
    difficulty: "Avançado",
    focus: ["Memória motora", "Planejamento", "Coordenação"],
    recommendedSessions: 2,
    status: "Beta",
  },
  {
    id: "movimento-suave",
    name: "Movimento Suave",
    description: "Abra e feche a mão seguindo uma curva de velocidade progressiva exibida na tela.",
    goal: "Desenvolver controle de velocidade e amplitude de movimento",
    duration: "5-9 min",
    difficulty: "Intermediário",
    focus: ["Amplitude", "Controle de velocidade", "Consistência"],
    recommendedSessions: 3,
    status: "Disponível",
  },
];
