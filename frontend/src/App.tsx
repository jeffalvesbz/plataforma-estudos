import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';

import ProtectedRoute from './components/ProtectedRoute';
import DashboardPage from './pages/DashboardPage';
import DisciplinesPage from './pages/DisciplinesPage';
import ErrorsPage from './pages/ErrorsPage';
import FlashcardsPage from './pages/FlashcardsPage';
import HistoryPage from './pages/HistoryPage';
import LoginPage from './pages/LoginPage';
import PlanningPage from './pages/PlanningPage';
import PomodoroPage from './pages/PomodoroPage';
import RevisionsPage from './pages/RevisionsPage';
import SettingsPage from './pages/SettingsPage';
import SimulationsPage from './pages/SimulationsPage';
import AppShell from './layouts/AppShell';
import { useAuthStore } from './store/useAuthStore';
import { useEstudoDevStore } from './store/useEstudoDevStore';

const App = () => {
  const initializeAuth = useAuthStore((state) => state.initialize);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hydrate = useEstudoDevStore((state) => state.hydrate);

  useEffect(() => {
    void initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      void hydrate();
    }
  }, [isAuthenticated, hydrate]);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="planning" element={<PlanningPage />} />
          <Route path="disciplines" element={<DisciplinesPage />} />
          <Route path="errors" element={<ErrorsPage />} />
          <Route path="revisions" element={<RevisionsPage />} />
          <Route path="pomodoro" element={<PomodoroPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="simulations" element={<SimulationsPage />} />
          <Route path="flashcards" element={<FlashcardsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default App;
