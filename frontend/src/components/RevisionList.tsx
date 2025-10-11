import { motion } from 'framer-motion';
import { CalendarClock, CheckCircle2, Clock } from 'lucide-react';

import type { Revision } from '../types/api';

interface RevisionListProps {
  revisions: Revision[];
  title: string;
}

const statusMap: Record<Revision['status'], { label: string; color: string; icon: JSX.Element }> = {
  pending: {
    label: 'Pendente',
    color: 'text-primary',
    icon: <Clock className="h-4 w-4" />
  },
  completed: {
    label: 'Concluída',
    color: 'text-success',
    icon: <CheckCircle2 className="h-4 w-4" />
  },
  skipped: {
    label: 'Adiada',
    color: 'text-slate-400',
    icon: <CalendarClock className="h-4 w-4" />
  }
};

export const RevisionList = ({ revisions, title }: RevisionListProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.15 }}
      className="flex h-full flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
    >
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
      <div className="space-y-4">
        {revisions.length === 0 && (
          <p className="text-sm text-slate-500">Nenhuma revisão agendada. Continue estudando para gerar novas recomendações!</p>
        )}
        {revisions.map((revision) => {
          const status = statusMap[revision.status];
          return (
            <div key={revision.id} className="flex items-start justify-between rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  Revisão em {new Date(revision.scheduled_for).toLocaleDateString('pt-BR')}
                </p>
                <p className="text-xs text-slate-500">Disciplina #{revision.discipline ?? 'Geral'}</p>
              </div>
              <div className={`flex items-center gap-2 text-xs font-semibold ${status.color}`}>
                {status.icon}
                {status.label}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default RevisionList;
