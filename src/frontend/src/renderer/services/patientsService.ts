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
    // Se não for JSON, retorna mensagem padrão com status
    return `${defaultMessage} (${response.status})`;
  }
}

export interface CreatePatientData {
  fullName: string;
  birthDate?: Date | string;
  cpf?: string;
  email?: string;
  phone?: string;
  address?: string;
  occupation?: string;
  workActivities?: string;
  dailyActivities?: string;
  medicalConditions?: string;
  notes?: string;
}

export interface UpdatePatientData {
  fullName?: string;
  birthDate?: Date | string;
  cpf?: string;
  email?: string;
  phone?: string;
  address?: string;
  occupation?: string;
  workActivities?: string;
  dailyActivities?: string;
  medicalConditions?: string;
  notes?: string;
}

export interface Patient {
  id: string;
  fullName: string;
  birthDate?: string;
  cpf?: string;
  email?: string;
  phone?: string;
  address?: string;
  occupation?: string;
  workActivities?: string;
  dailyActivities?: string;
  medicalConditions?: string;
  notes?: string;
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
}

class PatientsService {
  /**
   * Criar novo paciente
   */
  async createPatient(data: CreatePatientData): Promise<Patient> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/patients`, {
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
        return this.createPatient(data);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao criar paciente');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Listar todos os pacientes com busca opcional
   */
  async listPatients(search?: string): Promise<Patient[]> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const url = search
      ? `${API_BASE_URL}/patients?search=${encodeURIComponent(search)}`
      : `${API_BASE_URL}/patients`;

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
        return this.listPatients(search);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao listar pacientes');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Buscar paciente por ID
   */
  async getPatientById(id: string): Promise<Patient> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/patients/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.getPatientById(id);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao buscar paciente');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Atualizar paciente
   */
  async updatePatient(id: string, data: UpdatePatientData): Promise<Patient> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/patients/${id}`, {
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
        return this.updatePatient(id, data);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao atualizar paciente');
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Deletar paciente
   */
  async deletePatient(id: string): Promise<void> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/patients/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.deletePatient(id);
      }
      const errorMessage = await getErrorMessage(response, 'Erro ao deletar paciente');
      throw new Error(errorMessage);
    }

    return;
  }
}

// Exportar instância única do serviço
export const patientsService = new PatientsService();
