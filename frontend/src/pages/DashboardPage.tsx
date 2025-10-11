import { motion } from 'framer-motion';
import { Activity, AlarmClock, ListChecks, Target } from 'lucide-react';

import DashboardCharts from '../components/DashboardCharts';
import MetricCard from '../components/MetricCard';
import RevisionList from '../components/RevisionList';
import SessionTimeline from '../components/SessionTimeline';
import { useEstudoDevStore } from '../store/useEstudoDevStore';
import { formatDuration } from '../utils/api';

const DashboardPage = () => {
  const dashboard = useEstudoDevStore((state) => state.dashboard);
  const revisions = useEstudoDevStore((state) => state.revisions);
  const sessions = useEstudoDevStore((state) => state.sessions);
  const errors = useEstudoDevStore((state) => state.errors);

  return (
    <div className="flex flex-col gap-8">
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Minutos na semana"
          value={dashboard ? formatDuration(dashboard.total_minutes_week) : '0 min'}
          helper="Soma de todas as sessões registradas"
          icon={<Activity className="h-5 w-5" />}
        />
        <MetricCard
          label="Sessões registradas"
          value={dashboard?.total_sessions ?? 0}
          helper="Atualizado em tempo real pelo cronômetro"
          icon={<ListChecks className="h-5 w-5" />}
          accent="slate"
        />
        <MetricCard
          label="Pomodoros concluídos"
          value={dashboard?.pomodoro_rounds ?? 0}
          helper="Inclui pausas curtas e longas"
          icon={<AlarmClock className="h-5 w-5" />}
          accent="primary"
        />
        <MetricCard
          label="Revisões pendentes"
          value={dashboard?.revision_pending ?? 0}
          helper={`${dashboard?.revision_completed ?? 0} revisões concluídas nesta semana`}
          icon={<Target className="h-5 w-5" />}
          accent="success"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <DashboardCharts sessions={dashboard?.recent_sessions ?? sessions.slice(0, 10)} />
        </div>
        <RevisionList title="Próximas revisões" revisions={dashboard?.next_revisions ?? revisions.slice(0, 5)} />
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
        >
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Linha do tempo de estudos</h3>
          <p className="text-sm text-slate-500">
            Acompanhe suas últimas sessões e descubra padrões de produtividade.
          </p>
          <div className="mt-4">
            <SessionTimeline sessions={sessions.slice(0, 8)} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
        >
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Caderno de erros em destaque</h3>
          {errors.slice(0, 4).map((item) => (
            <div key={item.id} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.question_reference}</p>
              <p className="text-xs text-slate-500">Prioridade: {item.priority}</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.summary || item.details}</p>
            </div>
          ))}
          {errors.length === 0 && <p className="text-sm text-slate-500">Nenhum erro registrado. Continue praticando!</p>}
        </motion.div>
      </section>
    </div>
  );
};

export default DashboardPage;
