import { API_CONFIG } from '../config/api';
import { authService } from './authService';

const API_BASE_URL = API_CONFIG.BASE_URL;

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
  role: 'ADMIN' | 'THERAPIST';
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
  async updateProfile(data: UpdateProfileData): Promise<UserProfile> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      // Se o token expirou, tentar renovar
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.updateProfile(data); // Tentar novamente com novo token
      }
      const error = await response.json();
      throw new Error(error.message || 'Erro ao atualizar perfil');
    }

    return response.json();
  }

  /**
   * Alterar senha do usuário autenticado
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/users/me/password`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    if (!response.ok) {
      // Se o token expirou, tentar renovar
      if (response.status === 401) {
        await authService.refreshAccessToken();
        return this.changePassword(currentPassword, newPassword); // Tentar novamente
      }
      const error = await response.json();
      throw new Error(error.message || 'Erro ao alterar senha');
    }

    // No return value needed; resolve with void
  }

  /**
   * Listar todos os usuários (apenas ADMIN)
   */
  async findByRole(role?: 'ADMIN' | 'THERAPIST'): Promise<UserProfile[]> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const url = role
      ? `${API_BASE_URL}/users?role=${role}`
      : `${API_BASE_URL}/users`;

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
        return this.findByRole(role);
      }
      const error = await response.json();
      throw new Error(error.message || 'Erro ao listar usuários');
    }

    return response.json();
  }

  /**
   * Atualizar usuário (apenas ADMIN)
   */
  async adminUpdate(userId: string, data: { role?: 'ADMIN' | 'THERAPIST'; isActive?: boolean }): Promise<UserProfile> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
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
        return this.adminUpdate(userId, data);
      }
      const error = await response.json();
      throw new Error(error.message || 'Erro ao atualizar usuário');
    }

    return response.json();
  }
}

// Exportar instância única do serviço
export const usersService = new UsersService();
