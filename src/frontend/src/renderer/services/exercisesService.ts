import { getApiInstance, API_ENDPOINTS } from "../config/api";

/**
 * Helper para extrair mensagem de erro de forma segura
 */
async function getErrorMessage(
  error: unknown,
  defaultMessage: string
): Promise<string> {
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

/**
 * Interface para criar um novo exercício
 */
export interface CreateExerciseData {
  name: string;
  grip: string;
  description: string;
  defaultForcePct?: number;
  defaultDurationSec?: number;
  defaultRepetitions?: number;
  isActive?: boolean;
}

/**
 * Interface para atualizar um exercício
 */
export interface UpdateExerciseData {
  name?: string;
  grip?: string;
  description?: string;
  defaultForcePct?: number;
  defaultDurationSec?: number;
  defaultRepetitions?: number;
  isActive?: boolean;
}

/**
 * Interface para filtrar exercícios
 */
export interface QueryExerciseData {
  search?: string;
  grip?: string;
  active?: string;
  page?: number;
  pageSize?: number;
}

/**
 * Interface para um exercício individual
 */
export interface Exercise {
  id: string;
  name: string;
  grip: string;
  description: string;
  defaultForcePct?: number;
  defaultDurationSec?: number;
  defaultRepetitions?: number;
  isActive: boolean;
  createdAt: string;
}

/**
 * Interface para resposta de listagem de exercícios
 */
export interface ExerciseListResponse {
  items: Exercise[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

class ExercisesService {
  private api = getApiInstance();

  /**
   * Criar novo exercício
   */
  async createExercise(data: CreateExerciseData): Promise<Exercise> {
    try {
      const response = await this.api.post(
        API_ENDPOINTS.EXERCISES.CREATE,
        data
      );
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao criar exercício"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Listar todos os exercícios com filtros opcionais
   */
  async listExercises(
    query?: QueryExerciseData
  ): Promise<ExerciseListResponse> {
    try {
      const params = new URLSearchParams();

      if (query?.search) params.append("search", query.search);
      if (query?.grip) params.append("grip", query.grip);
      if (query?.active !== undefined)
        params.append("active", String(query.active));
      if (query?.page) params.append("page", String(query.page));
      if (query?.pageSize) params.append("pageSize", String(query.pageSize));

      let url = API_ENDPOINTS.EXERCISES.LIST;
      const queryString = params.toString();
      if (queryString) url += `?${queryString}`;

      const response = await this.api.get(url);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao listar exercícios"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Buscar exercício por ID
   */
  async getExerciseById(id: string): Promise<Exercise> {
    try {
      const response = await this.api.get(API_ENDPOINTS.EXERCISES.GET(id));
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao buscar exercício"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Atualizar exercício
   */
  async updateExercise(
    id: string,
    data: UpdateExerciseData
  ): Promise<Exercise> {
    try {
      const response = await this.api.patch(
        API_ENDPOINTS.EXERCISES.UPDATE(id),
        data
      );
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao atualizar exercício"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Deletar exercício (soft delete - marca como inativo)
   */
  async deleteExercise(id: string): Promise<Exercise> {
    try {
      const response = await this.api.delete(
        API_ENDPOINTS.EXERCISES.DELETE(id)
      );
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao deletar exercício"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Restaurar exercício (marca como ativo novamente)
   */
  async restoreExercise(id: string): Promise<Exercise> {
    try {
      const response = await this.api.patch(
        API_ENDPOINTS.EXERCISES.RESTORE(id)
      );
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao restaurar exercício"
      );
      throw new Error(errorMessage);
    }
  }
}

// Exportar instância única do serviço
export const exercisesService = new ExercisesService();
