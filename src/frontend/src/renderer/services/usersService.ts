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

export interface UpdateProfileData {
  phone?: string;
  specialty?: string;
  registryNumber?: string;
  avatarUrl?: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "THERAPIST";
  phone?: string;
  specialty?: string;
  registryNumber?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

class UsersService {
  /**
   * Atualizar perfil do usuário autenticado
   */
  private api = getApiInstance();

  async updateProfile(data: UpdateProfileData): Promise<UserProfile> {
    try {
      const response = await this.api.patch("/users/me", data);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao atualizar perfil"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Alterar senha do usuário autenticado
   */
  async changePassword(
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    try {
      await this.api.patch("/users/me/password", {
        currentPassword,
        newPassword,
      });
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao alterar senha"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Listar todos os usuários (apenas ADMIN)
   */
  async findByRole(role?: "ADMIN" | "THERAPIST"): Promise<UserProfile[]> {
    try {
      const url = role ? `/users?role=${role}` : "/users";
      const response = await this.api.get(url);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao listar usuários"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Atualizar usuário (apenas ADMIN)
   */
  async adminUpdate(
    userId: string,
    data: { role?: "ADMIN" | "THERAPIST"; isActive?: boolean }
  ): Promise<UserProfile> {
    try {
      const response = await this.api.patch(`/users/${userId}`, data);
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao atualizar usuário"
      );
      throw new Error(errorMessage);
    }
  }
}

// Exportar instância única do serviço
export const usersService = new UsersService();
