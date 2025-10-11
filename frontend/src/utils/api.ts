import axios from 'axios';

import { useAuthStore } from '../store/useAuthStore';

const baseURL = import.meta.env.VITE_API_URL ?? '/api';

export const apiClient = axios.create({
  baseURL
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const refreshToken = useAuthStore.getState().refreshToken;
    if (status === 401 && refreshToken) {
      try {
        const refreshResponse = await axios.post(
          `${baseURL}/token/refresh/`,
          { refresh: refreshToken }
        );
        const newAccess = refreshResponse.data.access;
        useAuthStore.getState().setTokens(newAccess, refreshToken);
        error.config.headers.Authorization = `Bearer ${newAccess}`;
        return apiClient.request(error.config);
      } catch (refreshError) {
        useAuthStore.getState().logout();
      }
    }
    return Promise.reject(error);
  }
);

export const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (!hours) {
    return `${remaining} min`;
  }
  return `${hours}h ${remaining}min`;
};
