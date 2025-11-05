export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  TIMEOUT: 30000, // 30 segundos
};

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
  },
  USERS: {
    UPDATE_PROFILE: '/users/me',
    CHANGE_PASSWORD: '/users/me/password',
    LIST: '/users',
    ADMIN_UPDATE: (id: string) => `/users/${id}`,
  },
  // Adicione outros endpoints aqui conforme necessário
  // PATIENTS: {
  //   LIST: '/patients',
  //   CREATE: '/patients',
  //   GET: (id: string) => `/patients/${id}`,
  //   UPDATE: (id: string) => `/patients/${id}`,
  //   DELETE: (id: string) => `/patients/${id}`,
  // },
};
