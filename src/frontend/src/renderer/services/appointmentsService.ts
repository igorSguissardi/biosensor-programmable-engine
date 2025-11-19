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

export interface CreateAppointmentData {
  patientId: string;
  therapistId: string;
  date: string;
  startTime: string;
  durationMin: number;
  type: string;
  notes?: string;
}

export interface UpdateAppointmentData {
  date?: string;
  durationMin?: number;
  type?: string;
  notes?: string;
  startTime?: string;
}

export interface Patient {
  id: string;
  fullName: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  therapistId: string;
  date: string;
  durationMin: number;
  type: string;
  status: "SCHEDULED" | "PRESENT" | "ABSENT" | "PENDING";
  notes?: string;
  patient: Patient;
  session?: {
    id: string;
    status: string;
  };
  createdAt: string;
  updatedAt: string;
}

class AppointmentsService {
  /**
   * Criar novo agendamento
   */
  private api = getApiInstance();
  async createAppointment(data: CreateAppointmentData): Promise<Appointment> {
    try {
      const response = await this.api.post(
        API_ENDPOINTS.APPOINTMENTS.CREATE,
        data
      );
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao criar agendamento"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Listar todos os agendamentos
   */
  async listAppointments(): Promise<Appointment[]> {
    try {
      const response = await this.api.get(API_ENDPOINTS.APPOINTMENTS.LIST);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao listar agendamentos"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Listar agendamentos semanais com filtros opcionais
   */
  async listWeeklyAppointments(
    from: string,
    patientId?: string
  ): Promise<Appointment[]> {
    try {
      let url = API_ENDPOINTS.APPOINTMENTS.LIST_PER_WEEKLY;
      const params = new URLSearchParams();
      params.append("from", from);
      if (patientId) params.append("patientId", patientId);

      const queryString = params.toString();
      if (queryString) url += `?${queryString}`;

      const response = await this.api.get(url);
      return response.data.items;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao listar agendamentos da semana"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Buscar agendamento por ID
   */
  async getAppointmentById(id: string): Promise<Appointment> {
    try {
      const response = await this.api.get(API_ENDPOINTS.APPOINTMENTS.GET(id));
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao buscar agendamento"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Atualizar agendamento
   */
  async updateAppointment(
    id: string,
    data: UpdateAppointmentData
  ): Promise<Appointment> {
    try {
      const response = await this.api.patch(
        API_ENDPOINTS.APPOINTMENTS.UPDATE(id),
        data
      );
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao atualizar agendamento"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Registrar presença/ausência (atualizar status)
   */
  async registerAttendance(
    id: string,
    status: "PRESENT" | "ABSENT" | "SCHEDULED"
  ): Promise<Appointment> {
    try {
      const response = await this.api.patch(
        API_ENDPOINTS.APPOINTMENTS.UPDATE_STATUS(id),
        { status }
      );
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao registrar presença"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Deletar agendamento
   */
  async deleteAppointment(id: string): Promise<void> {
    try {
      await this.api.delete(API_ENDPOINTS.APPOINTMENTS.DELETE(id));
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao deletar agendamento"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Buscar próximo agendamento do paciente
   */
  async getNextAppointmentByPatient(patientId: string): Promise<Appointment> {
    try {
      const response = await this.api.get(`/appointments/patient/${patientId}/next-appointment`);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao buscar próximo agendamento"
      );
      throw new Error(errorMessage);
    }
  }
}

// Exportar instância única do serviço
export const appointmentsService = new AppointmentsService();
