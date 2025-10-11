import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck2, CalendarClock, CalendarRange, CheckCircle2 } from 'lucide-react';

import { useEstudoDevStore } from '../store/useEstudoDevStore';
import { apiClient } from '../utils/api';

const RevisionCard = ({
  title,
  count,
  description,
  icon
}: {
  title: string;
  count: number;
  description: string;
  icon: JSX.Element;
}) => (
  <div className="flex items-start gap-3 rounded-3xl border border-slate-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">{icon}</div>
    <div>
      <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>
      <p className="text-2xl font-bold text-slate-900 dark:text-white">{count}</p>
      <p className="text-xs text-slate-500">{description}</p>
    </div>
  </div>
);

const RevisionsPage = () => {
  const { revisions, sessions, fetchRevisions } = useEstudoDevStore((state) => ({
    revisions: state.revisions,
    sessions: state.sessions,
    fetchRevisions: state.fetchRevisions
  }));

  const counters = useMemo(() => {
    const pending = revisions.filter((revision) => revision.status === 'pending');
    const today = pending.filter(
      (revision) => new Date(revision.scheduled_for).toDateString() === new Date().toDateString()
    );
    const completed = revisions.filter((revision) => revision.status === 'completed');
    const studyMinutes = sessions.reduce((acc, session) => acc + session.duration_minutes, 0);
    return {
      pending: pending.length,
      today: today.length,
      completed: completed.length,
      minutes: studyMinutes
    };
  }, [revisions, sessions]);

  const handleComplete = async (id: number) => {
    await apiClient.post(`/revisions/${id}/complete/`);
    await fetchRevisions();
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <RevisionCard
          title="Pendentes"
          count={counters.pending}
          description="Revisões aguardando confirmação"
          icon={<CalendarClock className="h-5 w-5" />}
        />
        <RevisionCard
          title="Para hoje"
          count={counters.today}
          description="Revisões que vencem nas próximas 24h"
          icon={<CalendarCheck2 className="h-5 w-5" />}
        />
        <RevisionCard
          title="Concluídas"
          count={counters.completed}
          description="Histórico de revisões finalizadas"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <RevisionCard
          title="Tempo estudado"
          count={counters.minutes}
          description="Minutos registrados que geram novas revisões"
          icon={<CalendarRange className="h-5 w-5" />}
        />
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Agenda inteligente</h2>
        <p className="text-sm text-slate-500">Revisões criadas automaticamente a partir das suas sessões de estudo.</p>

        <div className="mt-6 space-y-3">
          {revisions.map((revision) => (
            <motion.div
              key={revision.id}
              layout
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-4 transition hover:border-primary dark:border-slate-700"
            >
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Revisão para {new Date(revision.scheduled_for).toLocaleDateString('pt-BR')}
                  </p>
                  <p className="text-xs text-slate-500">
                    Status: <span className="font-semibold text-primary">{revision.status}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">
                    Sessão origem #{revision.source_session ?? 'N/A'}
                  </span>
                  {revision.status !== 'completed' && (
                    <button
                      onClick={() => handleComplete(revision.id)}
                      className="rounded-full bg-success/10 px-4 py-1 text-xs font-semibold text-success transition hover:bg-success/20"
                    >
                      Concluir revisão
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}

          {revisions.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              Ainda não há revisões programadas. Registre suas sessões para gerar recomendações automáticas.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default RevisionsPage;
