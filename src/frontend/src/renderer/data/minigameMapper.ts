import { Minigame, minigamesCatalog } from "./minigames";
import { BackendMinigame } from "../services/minigamesService";

export function slugifyMinigame(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Mapeia minigames vindos do backend para o catálogo usado no app,
 * reaproveitando metadados locais quando possível.
 */
export function mapBackendMinigames(
  backendList: BackendMinigame[],
  baseCatalog: Minigame[] = minigamesCatalog
): Minigame[] {
  const mapped = backendList.map((apiItem) => {
    const apiSlug = slugifyMinigame(apiItem.name);
    const fallback =
      baseCatalog.find((item) => slugifyMinigame(item.name) === apiSlug) ||
      baseCatalog.find((item) => item.name.toLowerCase() === apiItem.name.toLowerCase());

    return {
      ...(fallback ?? {
        id: apiSlug,
        name: apiItem.name,
        description: apiItem.description ?? "Minigame disponível.",
        goal: "Pratique coordenação e tempo de reação",
        duration: "3-5 min",
        difficulty: "Iniciante",
        focus: ["Coordenação", "Tempo de reação"],
        recommendedSessions: 1,
        status: apiItem.isActive ? "Disponível" : "Beta",
      }),
      id: fallback?.id ?? apiSlug,
      backendId: apiItem.id,
      name: apiItem.name,
      description: apiItem.description ?? fallback?.description ?? "Minigame disponível.",
      status: apiItem.isActive ? "Disponível" : "Beta",
    } as Minigame;
  });

  const merged = [
    ...mapped,
    ...baseCatalog.filter((item) => !mapped.some((m) => m.id === item.id)),
  ];

  return merged;
}
