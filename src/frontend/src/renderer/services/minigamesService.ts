import { getApiInstance, API_ENDPOINTS } from "../config/api";

async function getErrorMessage(error: unknown, defaultMessage: string): Promise<string> {
  try {
    if (error instanceof Object && "response" in error) {
      const apiError = error as { response?: { data?: { message?: string } } };
      if (apiError.response?.data?.message) {
        return apiError.response.data.message;
      }
    }
    return defaultMessage;
  } catch {
    return defaultMessage;
  }
}

export interface BackendMinigame {
  id: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  createdAt?: string;
}

export interface CreateMinigamePayload {
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface CreateMinigameResultPayload {
  patientId: string;
  minigameId: string;
  score: number;
  maxScore?: number;
  accuracyPct?: number;
  durationSec?: number;
  level?: string;
  playedAt?: string;
  metadata?: Record<string, unknown>;
}

export interface MinigameResult {
  id: string;
  patientId: string;
  minigameId: string;
  recordedByUserId?: string | null;
  score: number;
  maxScore?: number | null;
  accuracyPct?: number | null;
  durationSec?: number | null;
  level?: string | null;
  metadata?: Record<string, unknown> | null;
  playedAt: string;
  createdAt?: string;
  patient?: { id: string; fullName: string };
  minigame?: { id: string; name: string };
  recordedByUser?: { id: string; name: string; email?: string };
}

export interface MinigameResultsFilters {
  patientId?: string;
  minigameId?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

export interface MinigameResultsResponse {
  items: MinigameResult[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

class MinigamesService {
  private api = getApiInstance();

  async listMinigames(): Promise<BackendMinigame[]> {
    try {
      const response = await this.api.get(API_ENDPOINTS.MINIGAMES.LIST);
      return response.data;
    } catch (error) {
      const message = await getErrorMessage(error, "Erro ao listar minigames");
      throw new Error(message);
    }
  }

  async createMinigame(data: CreateMinigamePayload): Promise<BackendMinigame> {
    try {
      const response = await this.api.post(API_ENDPOINTS.MINIGAMES.CREATE, data);
      return response.data;
    } catch (error) {
      const message = await getErrorMessage(error, "Erro ao criar minigame");
      throw new Error(message);
    }
  }

  async recordResult(payload: CreateMinigameResultPayload): Promise<MinigameResult> {
    try {
      const response = await this.api.post(API_ENDPOINTS.MINIGAMES.RESULTS, payload);
      return response.data;
    } catch (error) {
      const message = await getErrorMessage(error, "Erro ao registrar resultado do minigame");
      throw new Error(message);
    }
  }

  async getResults(filters: MinigameResultsFilters): Promise<MinigameResultsResponse> {
    try {
      const response = await this.api.get(API_ENDPOINTS.MINIGAMES.RESULTS, { params: filters });
      return response.data;
    } catch (error) {
      const message = await getErrorMessage(error, "Erro ao buscar histórico do minigame");
      throw new Error(message);
    }
  }
}

export const minigamesService = new MinigamesService();
