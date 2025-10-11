import { Flame, History } from 'lucide-react';

import PomodoroTimer from '../components/PomodoroTimer';
import SessionTimeline from '../components/SessionTimeline';
import { useEstudoDevStore } from '../store/useEstudoDevStore';

const PomodoroPage = () => {
  const sessions = useEstudoDevStore((state) => state.sessions);

  const pomodoroSessions = sessions.filter((session) => session.session_type === 'pomodoro');

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[420px,1fr]">
      <div className="space-y-4">
        <PomodoroTimer />
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Estatísticas rápidas</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-500">
            <li className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-primary" /> Sessões Pomodoro registradas: {pomodoroSessions.length}
            </li>
            <li className="flex items-center gap-2">
              <History className="h-4 w-4 text-primary" /> Total de sessões: {sessions.length}
            </li>
          </ul>
        </div>
      </div>
      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Histórico Pomodoro</h3>
        <p className="text-sm text-slate-500">Visualize as últimas sessões registradas automaticamente.</p>
        <div className="mt-4 max-h-[520px] overflow-y-auto pr-2">
          <SessionTimeline sessions={pomodoroSessions.slice(0, 12)} />
        </div>
      </div>
    </div>
  );
};

export default PomodoroPage;
