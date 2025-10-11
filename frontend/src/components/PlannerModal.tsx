import { FormEvent, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { useEstudoDevStore } from '../store/useEstudoDevStore';
import type { PlannerBlock } from '../types/api';

interface PlannerModalProps {
  open: boolean;
  onClose: () => void;
}

const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

export const PlannerModal = ({ open, onClose }: PlannerModalProps) => {
  const disciplines = useEstudoDevStore((state) => state.disciplines);
  const addBlock = useEstudoDevStore((state) => state.addPlannerBlock);

  const [form, setForm] = useState({
    title: '',
    disciplineId: '',
    day: days[0],
    start: '08:00',
    end: '09:00',
    notes: ''
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const block: PlannerBlock = {
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      title: form.title || 'Bloco de estudo',
      disciplineId: form.disciplineId ? Number(form.disciplineId) : undefined,
      day: form.day,
      start: form.start,
      end: form.end,
      notes: form.notes
    };
    addBlock(block);
    onClose();
    setForm({ ...form, title: '', notes: '' });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <header className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Novo bloco de estudo</h2>
                <p className="text-sm text-slate-500">
                  Organize sua semana com blocos focados por disciplina e tempo.
                </p>
              </div>
              <button onClick={onClose} className="text-sm text-slate-500 hover:text-primary">Fechar</button>
            </header>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Título</label>
                <input
                  value={form.title}
                  onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  placeholder="Estudo dirigido"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Disciplina</label>
                  <select
                    value={form.disciplineId}
                    onChange={(event) => setForm((prev) => ({ ...prev, disciplineId: event.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="">Selecione</option>
                    {disciplines.map((discipline) => (
                      <option key={discipline.id} value={discipline.id}>
                        {discipline.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Dia</label>
                  <select
                    value={form.day}
                    onChange={(event) => setForm((prev) => ({ ...prev, day: event.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {days.map((day) => (
                      <option key={day}>{day}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Início</label>
                  <input
                    type="time"
                    value={form.start}
                    onChange={(event) => setForm((prev) => ({ ...prev, start: event.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Fim</label>
                  <input
                    type="time"
                    value={form.end}
                    onChange={(event) => setForm((prev) => ({ ...prev, end: event.target.value }))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Observações</label>
                <textarea
                  value={form.notes}
                  onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  rows={3}
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-primary py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-primary/90"
              >
                Salvar bloco
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PlannerModal;
