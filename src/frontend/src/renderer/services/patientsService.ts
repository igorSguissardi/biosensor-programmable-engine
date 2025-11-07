import { getApiInstance } from "../config/api";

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
  private api = getApiInstance();
  async createPatient(data: CreatePatientData): Promise<Patient> {
    try {
      const response = await this.api.post("/patients", data);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao criar paciente"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Listar todos os pacientes com busca opcional
   */
  async listPatients(search?: string): Promise<Patient[]> {
    try {
      const url = search
        ? `/patients?search=${encodeURIComponent(search)}`
        : "/patients";
      const response = await this.api.get(url);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao listar pacientes"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Buscar paciente por ID
   */
  async getPatientById(id: string): Promise<Patient> {
    try {
      const response = await this.api.get(`/patients/${id}`);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao buscar paciente"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Atualizar paciente
   */
  async updatePatient(id: string, data: UpdatePatientData): Promise<Patient> {
    try {
      const response = await this.api.patch(`/patients/${id}`, data);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao atualizar paciente"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Deletar paciente
   */
  async deletePatient(id: string): Promise<void> {
    try {
      await this.api.delete(`/patients/${id}`);
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao deletar paciente"
      );
      throw new Error(errorMessage);
    }
  }
}

// Exportar instância única do serviço
export const patientsService = new PatientsService();
