import { AnimatePresence, motion } from 'framer-motion';
import { PlusCircle, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';

import PlannerModal from '../components/PlannerModal';
import { useEstudoDevStore } from '../store/useEstudoDevStore';

const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

const PlanningPage = () => {
  const blocks = useEstudoDevStore((state) => state.plannerBlocks);
  const removeBlock = useEstudoDevStore((state) => state.removePlannerBlock);
  const disciplines = useEstudoDevStore((state) => state.disciplines);
  const [showModal, setShowModal] = useState(false);

  const groupedBlocks = useMemo(() => {
    return days.map((day) => ({
      day,
      items: blocks.filter((block) => block.day === day)
    }));
  }, [blocks]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Planejamento semanal</h2>
            <p className="text-sm text-slate-500">
              Organize blocos de estudos arrastando entre os dias ou criando novos horários personalizados.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-primary/90"
            >
              <PlusCircle className="h-4 w-4" /> Novo bloco
            </button>
            <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary hover:text-primary dark:border-slate-700 dark:text-slate-200">
              <RefreshCw className="h-4 w-4" /> Sugestão automática
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {disciplines.slice(0, 4).map((discipline) => (
            <div key={discipline.id} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{discipline.name}</p>
              <p className="text-xs text-slate-500">Meta semanal: {discipline.goal_minutes_per_week} min</p>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${Math.min(100, Math.round(discipline.progress))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {groupedBlocks.map(({ day, items }) => (
          <motion.div
            key={day}
            layout
            className="flex h-full min-h-[280px] flex-col gap-4 rounded-3xl border border-dashed border-slate-200 bg-white/60 p-4 shadow-soft dark:border-slate-700 dark:bg-slate-900/80"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-white">{day}</h3>
              <span className="text-xs text-slate-400">{items.length} blocos</span>
            </div>
            <AnimatePresence>
              {items.length === 0 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-6 text-sm text-slate-400"
                >
                  Arraste blocos para este dia ou crie um novo planejamento.
                </motion.p>
              )}
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="rounded-2xl bg-white p-4 shadow-soft dark:bg-slate-950"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
                    <button
                      onClick={() => removeBlock(item.id)}
                      className="text-xs text-slate-400 transition hover:text-primary"
                    >
                      remover
                    </button>
                  </div>
                  <p className="text-xs text-slate-500">{item.start} - {item.end}</p>
                  {item.notes && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.notes}</p>}
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      <PlannerModal open={showModal} onClose={() => setShowModal(false)} />
    </div>
  );
};

export default PlanningPage;
