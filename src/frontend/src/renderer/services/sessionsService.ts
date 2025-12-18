import { API_CONFIG } from "../config/api";
import { authService } from "./authService";

const API_BASE_URL = API_CONFIG.BASE_URL;

/**
 * Helper para extrair mensagem de erro de forma segura
 */
async function getErrorMessage(
  response: Response,
  defaultMessage: string
): Promise<string> {
  try {
    const error = await response.json();
    return error.message || defaultMessage;
  } catch {
    return `${defaultMessage} (${response.status})`;
  }
}

export interface CreateSessionData {
  patientId: string;
  planId: string;
  appointmentId: string;
}

export interface SessionExercise {
  id: string;
  sessionId: string;
  theraphyPlanItemId: string;
  order: number;
  targetForcePct: number;
  durationSec: number;
  repetitionsPlanned: number;
  repetitionsDone: number;
  successRatePct?: number;
  avgForcePct?: number;
  therapyPlanItem?: {
    id: string;
    exerciseDefId?: string;
    exerciseDef?: {
      id: string;
      name: string;
      grip?: string;
    };
  };
}

export interface Session {
  id: string;
  patientId: string;
  therapistId: string;
  planId?: string;
  appointmentId?: string;
  status: "CREATED" | "RUNNING" | "COMPLETED" | "CANCELLED";
  startedAt?: string;
  endedAt?: string;
  successRatePct?: number;
  totalDurationSec?: number;
  createdAt: string;
  updatedAt: string;
  patient?: {
    id: string;
    fullName: string;
  };
  plan?: {
    id: string;
    title: string;
  };
  appointment?: {
    id: string;
    date: string;
    type: string;
  };
  exercises?: SessionExercise[];
  observations?: SessionObservation[];
}

export interface SessionObservation {
  id: string;
  sessionId: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface TelemetryReading {
  timestamp: string;
  sensorId?: string;
  payload: Record<string, any>;
}

export interface CreateTelemetryData {
  readings: TelemetryReading[];
}

export interface CreateObservationData {
  text: string;
}

export interface CreateSessionExerciseData {
  theraphyPlanItemId?: string; // Opcional para exercícios TOYA sem TherapyPlanItem
  order: number;
  targetForcePct: number;
  durationSec: number;
  repetitionsPlanned: number;
  notes?: string; // Nome/descrição do exercício (útil para TOYA)
}

export interface UpdateSessionExerciseData {
  repetitionsDone?: number;
  avgForcePct?: number;
  successRatePct?: number;
  notes?: string;
}

export interface SessionSummary {
  id: string;
  patientId: string;
  therapistId: string;
  status: string;
  startedAt?: string;
  endedAt?: string;
  successRatePct?: number;
  totalDurationSec?: number;
  patient: {
    id: string;
    fullName: string;
  };
  therapist: {
    id: string;
    name: string;
  };
  exercises: SessionExercise[];
  observations: SessionObservation[];
  telemetry?: TelemetryReading[];
}

export interface PaginatedSessions {
  items: Session[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

class SessionsService {
  /**
   * Criar nova sessão
   */
  async createSession(data: CreateSessionData): Promise<Session> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(`${API_BASE_URL}/sessions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.createSession(data);
      }
      const errorData = await response.json().catch(() => ({}));
      const errorMessage =
        errorData.message || `Erro ao criar sessão (${response.status})`;
      console.error("Erro ao criar sessão:", errorMessage, errorData);
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Listar todas as sessões com paginação
   */
  async listSessions(page = 1, pageSize = 10): Promise<PaginatedSessions> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const url = `${API_BASE_URL}/sessions?page=${page}&pageSize=${pageSize}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.listSessions(page, pageSize);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao listar sessões"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Buscar sessão por ID
   */
  async getSessionById(id: string): Promise<Session> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${id}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.getSessionById(id);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao buscar sessão"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Atualizar sessão
   */
  async updateSession(
    id: string,
    data: { planId?: string; status?: string }
  ): Promise<Session> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${id}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.updateSession(id, data);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao atualizar sessão"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Iniciar sessão
   */
  async startSession(id: string): Promise<Session> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${id}/start`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.startSession(id);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao iniciar sessão"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Obter próximo exercício
   */
  async getNextExercise(id: string): Promise<{
    hasNext: boolean;
    message: string;
    nextExercise: SessionExercise | null;
  }> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(
      `${API_BASE_URL}/sessions/${id}/next-exercise`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.getNextExercise(id);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao buscar próximo exercício"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Adicionar exercício à sessão
   */
  async createExercise(
    sessionId: string,
    data: CreateSessionExerciseData
  ): Promise<SessionExercise> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(
      `${API_BASE_URL}/sessions/${sessionId}/exercises`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.createExercise(sessionId, data);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao adicionar exercício"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Atualizar exercício da sessão
   */
  async updateExercise(
    sessionId: string,
    exerciseId: string,
    data: UpdateSessionExerciseData
  ): Promise<SessionExercise> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(
      `${API_BASE_URL}/sessions/${sessionId}/exercises/${exerciseId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.updateExercise(sessionId, exerciseId, data);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao atualizar exercício"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Deletar exercício da sessão
   */
  async deleteExercise(sessionId: string, exerciseId: string): Promise<void> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(
      `${API_BASE_URL}/sessions/${sessionId}/exercises/${exerciseId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.deleteExercise(sessionId, exerciseId);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao deletar exercício"
      );
      throw new Error(errorMessage);
    }

    return;
  }

  /**
   * Enviar dados de telemetria
   */
  async sendTelemetry(
    sessionId: string,
    data: CreateTelemetryData
  ): Promise<{ success: boolean }> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(
      `${API_BASE_URL}/sessions/${sessionId}/telemetry`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.sendTelemetry(sessionId, data);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao enviar telemetria"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Completar sessão
   */
  async completeSession(id: string): Promise<Session> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${id}/complete`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.completeSession(id);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao completar sessão"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Cancelar sessão
   */
  async cancelSession(id: string): Promise<Session> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${id}/cancel`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.cancelSession(id);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao cancelar sessão"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Adicionar observação à sessão
   */
  async addObservation(
    sessionId: string,
    data: CreateObservationData
  ): Promise<SessionObservation> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(
      `${API_BASE_URL}/sessions/${sessionId}/observations`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.addObservation(sessionId, data);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao adicionar observação"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Obter dados de telemetria da sessão
   */
  async getTelemetry(sessionId: string): Promise<TelemetryReading[]> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(
      `${API_BASE_URL}/sessions/${sessionId}/telemetry`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.getTelemetry(sessionId);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao buscar telemetria"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Obter resumo da sessão
   */
  async getSessionSummary(id: string): Promise<SessionSummary> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${id}/summary`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.getSessionSummary(id);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao buscar resumo da sessão"
      );
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Deletar sessão (apenas se status for CREATED)
   */
  async deleteSession(id: string): Promise<void> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error("Token de acesso não encontrado");
    }

    const response = await fetch(`${API_BASE_URL}/sessions/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.deleteSession(id);
      }
      const errorMessage = await getErrorMessage(
        response,
        "Erro ao deletar sessão"
      );
      throw new Error(errorMessage);
    }

    return;
  }
}

// Exportar instância única do serviço
export const sessionsService = new SessionsService();
