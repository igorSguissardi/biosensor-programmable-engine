import { API_CONFIG } from '../config/api';
import { authService } from './authService';

const API_BASE_URL = API_CONFIG.BASE_URL;

/**
 * Helper para extrair mensagem de erro de forma segura
 */
async function getErrorMessage(response: Response, defaultMessage: string): Promise<string> {
  try {
    const error = await response.json();
    return error.message || defaultMessage;
  } catch {
    return `${defaultMessage} (${response.status})`;
  }
}

export interface CreatePlanData {
  patientId: string;
  title: string;
  generatedJsCode?: string;
}

export interface UpdatePlanData {
  title?: string;
  isActive?: boolean;
}

export interface PlanItem {
  id: string;
  planId: string;
  order: number;
  exerciseDefId?: string;
  targetForcePct: number;
  durationSec: number;
  weight?: number;
  description?: string;
  repetitions: number;
  notes?: string;
  exerciseDef?: {
    id: string;
    name: string;
    grip?: string;
  };
}

export interface Plan {
  id: string;
  patientId: string;
  therapistId: string;
  title: string;
  generatedJsCode?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  patient?: {
    id: string;
    fullName: string;
  };
  items?: PlanItem[];
}

export interface CreatePlanItemData {
  order: number;
  exerciseDefId?: string;
  targetForcePercent: number;
  durationSec: number;
  weightKg: number;
  description: string;
  repetitions: number;
  notes?: string;
}

export interface UpdatePlanItemData {
  order?: number;
  exerciseDefId?: string;
  targetForcePercent?: number;
  durationSec?: number;
  weight?: number;
  description?: string;
  repetitions?: number;
  notes?: string;
}

export interface PaginatedPlans {
  items: Plan[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

class PlansService {
  /**
   * Criar novo plano
   */
  async createPlan(data: CreatePlanData): Promise<Plan> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/plans`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.createPlan(data);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao criar plano');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Criar plano com items de uma vez
   */
  async createPlanWithItems(data: CreatePlanData & { items: CreatePlanItemData[] }): Promise<Plan> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/plans/with-items`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.createPlanWithItems(data);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao criar plano com items');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Listar todos os planos com paginação e filtros
   */
  async listPlans(
    page: number = 1,
    pageSize: number = 10,
    patientId?: string,
    active?: boolean
  ): Promise<PaginatedPlans> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const params = new URLSearchParams({
      page: page.toString(),
      pageSize: pageSize.toString(),
    });

    if (patientId) params.append('patientId', patientId);
    if (active !== undefined) params.append('active', active.toString());

    const url = `${API_BASE_URL}/plans?${params.toString()}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.listPlans(page, pageSize, patientId, active);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao listar planos');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Buscar plano ativo atual de um paciente
   */
  async getCurrentActivePlan(patientId: string): Promise<Plan> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const params = new URLSearchParams({
      patientId: patientId,
    });

    const url = `${API_BASE_URL}/plans/current/active?${params.toString()}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.getCurrentActivePlan(patientId);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao buscar plano ativo');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Buscar plano por ID
   */
  async getPlanById(id: string): Promise<Plan> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/plans/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.getPlanById(id);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao buscar plano');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Atualizar plano
   */
  async updatePlan(id: string, data: UpdatePlanData): Promise<Plan> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/plans/${id}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.updatePlan(id, data);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao atualizar plano');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Adicionar item ao plano
   */
  async addPlanItem(planId: string, data: CreatePlanItemData): Promise<PlanItem> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/plans/${planId}/item`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.addPlanItem(planId, data);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao adicionar item ao plano');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Atualizar item do plano
   */
  async updatePlanItem(planId: string, itemId: string, data: UpdatePlanItemData): Promise<PlanItem> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/plans/${planId}/items/${itemId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.updatePlanItem(planId, itemId, data);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao atualizar item do plano');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Remover item do plano
   */
  async removePlanItem(planId: string, itemId: string): Promise<void> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/plans/${planId}/items/${itemId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.removePlanItem(planId, itemId);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao remover item do plano');
      throw new Error(errorMessage);
    }

    return;
  }
}

// Exportar instância única do serviço
export const plansService = new PlansService();
