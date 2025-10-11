import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PauseCircle, PlayCircle, RotateCcw } from 'lucide-react';

import { useAuthStore } from '../store/useAuthStore';
import { useEstudoDevStore } from '../store/useEstudoDevStore';
import { apiClient } from '../utils/api';

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
};

type PomodoroMode = 'focus' | 'short' | 'long';

const modeLabels: Record<PomodoroMode, string> = {
  focus: 'Foco',
  short: 'Pausa curta',
  long: 'Pausa longa'
};

interface PomodoroTimerProps {
  defaultDiscipline?: number | null;
}

export const PomodoroTimer = ({ defaultDiscipline }: PomodoroTimerProps) => {
  const profile = useAuthStore((state) => state.profile);
  const fetchSessions = useEstudoDevStore((state) => state.fetchSessions);
  const [mode, setMode] = useState<PomodoroMode>('focus');
  const [isRunning, setIsRunning] = useState(false);
  const [rounds, setRounds] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(() => (profile?.pomodoro_duration ?? 25) * 60);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const durationForMode = useMemo(() => {
    if (mode === 'focus') return (profile?.pomodoro_duration ?? 25) * 60;
    if (mode === 'short') return (profile?.short_break_duration ?? 5) * 60;
    return (profile?.long_break_duration ?? 15) * 60;
  }, [mode, profile]);

  useEffect(() => {
    setSecondsLeft(durationForMode);
  }, [mode, durationForMode]);

  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          handleSessionEnd();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const startTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(durationForMode);
    }
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const resetTimer = () => {
    pauseTimer();
    setSecondsLeft(durationForMode);
  };

  const handleSessionEnd = async () => {
    pauseTimer();
    if (mode === 'focus') {
      const payload = {
        discipline: defaultDiscipline,
        duration_minutes: Math.round(durationForMode / 60),
        session_type: 'pomodoro',
        pomodoro_rounds: rounds + 1,
        notes: 'Sessão registrada automaticamente pelo Pomodoro EstudoDEV'
      };
      await apiClient.post('/study_sessions/', payload);
      await fetchSessions();
      const nextRounds = rounds + 1;
      setRounds(nextRounds);
      if (nextRounds % 4 === 0) {
        setMode('long');
      } else {
        setMode('short');
      }
    } else {
      setMode('focus');
    }
  };

  return (
    <motion.div
      layout
      className="flex flex-col items-center gap-6 rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1 text-sm font-semibold text-primary">
        {modeLabels[mode]}
      </div>
      <div className="text-6xl font-bold tracking-wide text-slate-900 dark:text-white">{formatTime(secondsLeft)}</div>
      <div className="flex gap-3">
        {!isRunning ? (
          <button
            onClick={startTimer}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-primary/90"
          >
            <PlayCircle className="h-5 w-5" /> Iniciar
          </button>
        ) : (
          <button
            onClick={pauseTimer}
            className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary hover:text-primary dark:border-slate-700 dark:text-slate-200"
          >
            <PauseCircle className="h-5 w-5" /> Pausar
          </button>
        )}
        <button
          onClick={resetTimer}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary hover:text-primary dark:border-slate-700 dark:text-slate-200"
        >
          <RotateCcw className="h-5 w-5" /> Resetar
        </button>
      </div>
      <div className="flex gap-2 text-xs text-slate-500">
        <span>Rodadas concluídas: {rounds}</span>
        <span>•</span>
        <span>Duração foco: {profile?.pomodoro_duration ?? 25} min</span>
        <span>•</span>
        <span>Pausa curta: {profile?.short_break_duration ?? 5} min</span>
      </div>
    </motion.div>
  );
};

export default PomodoroTimer;
