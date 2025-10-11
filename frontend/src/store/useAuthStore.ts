import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import axios from 'axios';

import type { UserProfile } from '../types/api';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  setTokens: (access: string | null, refresh: string | null) => void;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
}

interface TokenResponse {
  access: string;
  refresh: string;
}

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      profile: null,
      loading: false,
      error: null,
      setTokens: (access, refresh) => {
        set({
          accessToken: access,
          refreshToken: refresh,
          isAuthenticated: Boolean(access)
        });
      },
      initialize: async () => {
        const token = get().accessToken;
        if (!token) return;
        await get().updateProfile({});
      },
      login: async (username, password) => {
        set({ loading: true, error: null });
        try {
          const { data } = await axios.post<TokenResponse>(`${API_BASE_URL}/token/`, {
            username,
            password
          });
          set({ accessToken: data.access, refreshToken: data.refresh, isAuthenticated: true, error: null });
          await get().updateProfile({});
        } catch (error) {
          set({ error: 'Não foi possível autenticar. Verifique suas credenciais.' });
        } finally {
          set({ loading: false });
        }
      },
      logout: () => {
        set({ accessToken: null, refreshToken: null, isAuthenticated: false, profile: null });
      },
      updateProfile: async (profile) => {
        try {
          const token = get().accessToken;
          if (!token) {
            throw new Error('Token inválido');
          }
          const headers = { Authorization: `Bearer ${token}` } as const;
          if (profile && Object.keys(profile).length) {
            const { data } = await axios.patch<UserProfile>(`${API_BASE_URL}/profile/`, profile, { headers });
            set({ profile: data });
          } else {
            const { data } = await axios.get<UserProfile>(`${API_BASE_URL}/profile/`, { headers });
            set({ profile: data });
          }
        } catch (error) {
          set({ error: 'Falha ao carregar perfil' });
        }
      }
    }),
    {
      name: 'estudodev-auth',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);
