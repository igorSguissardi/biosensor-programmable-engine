import axios, { AxiosError, AxiosInstance } from "axios";
import { authService } from "../services/authService";

export const API_CONFIG = {
  //@ts-expect-error ENV exists in Vite projects
  BASE_URL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  COMPILER_URL:
    //@ts-expect-error ENV exists in Vite projects
    import.meta.env.VITE_COMPILER_API_URL || "http://localhost:8000",
  TIMEOUT: 30000, // 30 segundos
};

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    REFRESH: "/auth/refresh",
    ME: "/auth/me",
  },
  USERS: {
    UPDATE_PROFILE: "/users/me",
    CHANGE_PASSWORD: "/users/me/password",
    LIST: "/users",
    ADMIN_UPDATE: (id: string) => `/users/${id}`,
  },
  PATIENTS: {
    LIST: "/patients",
    CREATE: "/patients",
    GET: (id: string) => `/patients/${id}`,
    UPDATE: (id: string) => `/patients/${id}`,
    DELETE: (id: string) => `/patients/${id}`,
  },
  APPOINTMENTS: {
    LIST: "/appointments",
    LIST_PER_WEEKLY: "/appointments/weekly",
    GET: (id: string) => `/appointments/${id}`,
    CREATE: "/appointments",
    UPDATE: (id: string) => `/appointments/${id}`,
    DELETE: (id: string) => `/appointments/${id}`,
    UPDATE_STATUS: (id: string) => `/appointments/${id}/status`,
  },
  EXERCISES: {
    LIST: "/exercises",
    CREATE: "/exercises",
    GET: (id: string) => `/exercises/${id}`,
    UPDATE: (id: string) => `/exercises/${id}`,
    DELETE: (id: string) => `/exercises/${id}`,
    RESTORE: (id: string) => `/exercises/${id}/restore`,
  },
  COMPILER: {
    COMPILE: "/compile",
    GENERATE: "/generate",
  },
  AGENT: {
    GENERATE_CODE: "/agent/generate-code",
    FIX_CODE: "/agent/fix-code",
  },
  MINIGAMES: {
    LIST: "/minigames",
    CREATE: "/minigames",
    RESULTS: "/minigames/results",
  },
};

let isRefreshing = false;

let failedQueue: {
  onSuccess: (token: string) => void;
  onFailure: (err: AxiosError) => void;
}[] = [];

let apiInstance: AxiosInstance | null = null;

function createApiInstance(): AxiosInstance {
  const instance = axios.create({
    baseURL: API_CONFIG.BASE_URL,
  });

  // Interceptor de request para adicionar o token dinamicamente
  instance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("accessToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  instance.interceptors.response.use(
    (response) => {
      return response;
    },
    (error: AxiosError) => {
      if (error.response?.status === 401) {
        const originalConfig = error.config as {
          headers?: Record<string, string>;
        };

        const refreshToken = localStorage.getItem("refreshToken");
        if (!isRefreshing && refreshToken) {
          isRefreshing = true;
          return instance
            .post(API_ENDPOINTS.AUTH.REFRESH, { refreshToken })
            .then((response) => {
              const newAccessToken = response.data.accessToken;
              const newRefreshToken = response.data.refreshToken;

              // Atualizar tokens no localStorage
              localStorage.setItem("accessToken", newAccessToken);
              localStorage.setItem("refreshToken", newRefreshToken);

              // Atualizar header de autorização da instância
              instance.defaults.headers.common["Authorization"] =
                `Bearer ${newAccessToken}`;

              // Atualizar header da requisição original
              if (originalConfig && originalConfig.headers) {
                originalConfig.headers["Authorization"] =
                  `Bearer ${newAccessToken}`;
              }

              failedQueue.forEach((request) =>
                request.onSuccess(newAccessToken)
              );
              failedQueue = [];
              return instance(originalConfig);
            })
            .catch((err) => {
              // Retorna os erros que estão salvos na fila de requisições que falharam
              failedQueue.forEach((request) => request.onFailure(err));
              // Limpa a fila de requisições que falharam
              failedQueue = [];

              // Caso der erro desloga o usuário
              authService.logout();
              return Promise.reject(err);
            })
            .finally(() => {
              // Indica que a requisição de refreshToken acabou
              isRefreshing = false;
            });
        } else if (isRefreshing) {
          return new Promise((resolve, reject) => {
            // Adiciona a requisição na fila de requisições que falharam com as informações necessárias para refazer a requisição novamente
            failedQueue.push({
              // Se a requisição der sucesso, chama o onSuccess
              onSuccess: (token: string) => {
                // Adiciona o novo token gerado no refresh token no header de autorização
                if (originalConfig && originalConfig.headers) {
                  originalConfig.headers["Authorization"] = `Bearer ${token}`;
                }

                // Faz a requisição novamente passando as informações originais da requisição que falhou
                resolve(instance(originalConfig));
              },
              // Se a requisição der erro, chama o onFailure
              onFailure: (err: AxiosError) => {
                // Se não for possivel refazer a requisição, retorna o erro
                reject(err);
              },
            });
          });
        } else {
          authService.logout();
        }
      }
      return Promise.reject(error);
    }
  );

  return instance;
}

export function getApiInstance(): AxiosInstance {
  if (!apiInstance) {
    apiInstance = createApiInstance();
  }
  return apiInstance;
}
