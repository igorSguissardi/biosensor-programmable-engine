import { API_CONFIG, API_ENDPOINTS } from '../config/api';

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

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role?: 'ADMIN' | 'THERAPIST';
  phone?: string;
  specialty?: string;
  registryNumber?: string;
  avatarUrl?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface RefreshTokenData {
  refreshToken: string;
}

class AuthService {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor() {
    // Carregar tokens do localStorage ao inicializar
    this.accessToken = localStorage.getItem('accessToken');
    this.refreshToken = localStorage.getItem('refreshToken');
  }

  /**
   * Registrar novo usuário
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.REGISTER}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorMessage = await getErrorMessage(response, 'Erro ao registrar usuário');
      throw new Error(errorMessage);
    }

    const authData: AuthResponse = await response.json();
    this.saveTokens(authData.accessToken, authData.refreshToken);
    return authData;
  }

  /**
   * Fazer login
   */
  async login(data: LoginData): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.LOGIN}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorMessage = await getErrorMessage(response, 'Erro ao fazer login');
      throw new Error(errorMessage);
    }

    const authData: AuthResponse = await response.json();
    this.saveTokens(authData.accessToken, authData.refreshToken);
    return authData;
  }

  /**
   * Renovar token de acesso
   */
  async refreshAccessToken(): Promise<string> {
    if (!this.refreshToken) {
      throw new Error('Refresh token não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken: this.refreshToken }),
    });

    if (!response.ok) {
      this.clearTokens();
      throw new Error('Erro ao renovar token');
    }

    const { accessToken } = await response.json();
    this.accessToken = accessToken;
    localStorage.setItem('accessToken', accessToken);
    return accessToken;
  }

  /**
   * Obter dados do usuário autenticado
   */
  async getCurrentUser(): Promise<User> {
    const token = this.getAccessToken();
    if (!token) {
      throw new Error('Token de acesso não encontrado');
    }

    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.ME}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      // Se o token expirou, tentar renovar
      if (response.status === 401) {
        await this.refreshAccessToken();
        return this.getCurrentUser(); // Tentar novamente com novo token
      }
      throw new Error('Erro ao obter dados do usuário');
    }

    return response.json();
  }

  /**
   * Fazer logout
   */
  logout(): void {
    this.clearTokens();
  }

  /**
   * Verificar se o usuário está autenticado
   */
  isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  /**
   * Obter token de acesso
   */
  getAccessToken(): string | null {
    return this.accessToken;
  }

  /**
   * Obter token de refresh
   */
  getRefreshToken(): string | null {
    return this.refreshToken;
  }

  /**
   * Salvar tokens no localStorage e na memória
   */
  private saveTokens(accessToken: string, refreshToken: string): void {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  }

  /**
   * Limpar tokens do localStorage e da memória
   */
  private clearTokens(): void {
    this.accessToken = null;
    this.refreshToken = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
}

// Exportar instância única do serviço
export const authService = new AuthService();
