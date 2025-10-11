import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { apiClient } from '../utils/api';
import type {
  DashboardSummary,
  Discipline,
  ErrorEntry,
  Flashcard,
  PlannerBlock,
  Revision,
  Simulation,
  StudySession,
  Topic
} from '../types/api';

interface EstudoDevState {
  dashboard: DashboardSummary | null;
  disciplines: Discipline[];
  topics: Topic[];
  sessions: StudySession[];
  simulations: Simulation[];
  errors: ErrorEntry[];
  revisions: Revision[];
  flashcards: Flashcard[];
  plannerBlocks: PlannerBlock[];
  loading: boolean;
  error: string | null;
  fetchDashboard: () => Promise<void>;
  fetchDisciplines: () => Promise<void>;
  fetchSessions: () => Promise<void>;
  fetchRevisions: () => Promise<void>;
  fetchErrors: () => Promise<void>;
  fetchSimulations: () => Promise<void>;
  fetchFlashcards: () => Promise<void>;
  addPlannerBlock: (block: PlannerBlock) => void;
  removePlannerBlock: (blockId: string) => void;
  hydrate: () => Promise<void>;
}

export const useEstudoDevStore = create<EstudoDevState>()(
  persist(
    (set, get) => ({
      dashboard: null,
      disciplines: [],
      topics: [],
      sessions: [],
      simulations: [],
      errors: [],
      revisions: [],
      flashcards: [],
      plannerBlocks: [],
      loading: false,
      error: null,
      hydrate: async () => {
        await Promise.all([
          get().fetchDashboard(),
          get().fetchDisciplines(),
          get().fetchSessions(),
          get().fetchRevisions(),
          get().fetchErrors(),
          get().fetchSimulations(),
          get().fetchFlashcards()
        ]);
      },
      fetchDashboard: async () => {
        try {
          const { data } = await apiClient.get<DashboardSummary>('/dashboard/');
          set({ dashboard: data });
        } catch (error) {
          set({ error: 'Não foi possível carregar o dashboard.' });
        }
      },
      fetchDisciplines: async () => {
        try {
          const { data } = await apiClient.get<Discipline[]>('/disciplines/');
          set({ disciplines: data });
          const { data: topics } = await apiClient.get<Topic[]>('/topics/');
          set({ topics });
        } catch (error) {
          set({ error: 'Falha ao carregar disciplinas.' });
        }
      },
      fetchSessions: async () => {
        try {
          const { data } = await apiClient.get<StudySession[]>('/study_sessions/');
          set({ sessions: data });
        } catch (error) {
          set({ error: 'Falha ao carregar sessões.' });
        }
      },
      fetchRevisions: async () => {
        try {
          const { data } = await apiClient.get<Revision[]>('/revisions/');
          set({ revisions: data });
        } catch (error) {
          set({ error: 'Falha ao carregar revisões.' });
        }
      },
      fetchErrors: async () => {
        try {
          const { data } = await apiClient.get<ErrorEntry[]>('/errors/');
          set({ errors: data });
        } catch (error) {
          set({ error: 'Falha ao carregar caderno de erros.' });
        }
      },
      fetchSimulations: async () => {
        try {
          const { data } = await apiClient.get<Simulation[]>('/simulations/');
          set({ simulations: data });
        } catch (error) {
          set({ error: 'Falha ao carregar simulados.' });
        }
      },
      fetchFlashcards: async () => {
        try {
          const { data } = await apiClient.get<Flashcard[]>('/flashcards/');
          set({ flashcards: data });
        } catch (error) {
          set({ error: 'Falha ao carregar flashcards.' });
        }
      },
      addPlannerBlock: (block) => {
        set((state) => ({ plannerBlocks: [...state.plannerBlocks, block] }));
      },
      removePlannerBlock: (blockId) => {
        set((state) => ({ plannerBlocks: state.plannerBlocks.filter((block) => block.id !== blockId) }));
      }
    }),
    {
      name: 'estudodev-storage',
      partialize: (state) => ({ plannerBlocks: state.plannerBlocks })
    }
  )
);
