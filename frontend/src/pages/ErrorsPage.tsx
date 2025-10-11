import { FormEvent, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Filter, Flame, NotebookPen, Trash2 } from 'lucide-react';

import { useEstudoDevStore } from '../store/useEstudoDevStore';
import { apiClient } from '../utils/api';
import type { ErrorEntry } from '../types/api';

const priorityLabels: Record<ErrorEntry['priority'], string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta'
};

const ErrorsPage = () => {
  const { errors, disciplines, fetchErrors } = useEstudoDevStore((state) => ({
    errors: state.errors,
    disciplines: state.disciplines,
    fetchErrors: state.fetchErrors
  }));

  const [filters, setFilters] = useState({
    disciplineId: 'all',
    priority: 'all'
  });

  const [form, setForm] = useState({
    discipline: '',
    question_reference: '',
    details: '',
    priority: 'medium'
  });

  const filteredErrors = useMemo(() => {
    return errors.filter((item) => {
      const disciplineOk = filters.disciplineId === 'all' || String(item.discipline ?? '') === filters.disciplineId;
      const priorityOk = filters.priority === 'all' || item.priority === filters.priority;
      return disciplineOk && priorityOk;
    });
  }, [errors, filters]);

  const handleCreateError = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await apiClient.post('/errors/', {
      ...form,
      discipline: form.discipline || null
    });
    setForm({ discipline: '', question_reference: '', details: '', priority: 'medium' });
    await fetchErrors();
  };

  const handleDelete = async (id: number) => {
    await apiClient.delete(`/errors/${id}/`);
    await fetchErrors();
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px,1fr]">
      <motion.aside
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="h-fit rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Registrar erro</h2>
        <p className="text-sm text-slate-500">Anote questões importantes para revisitar nos próximos ciclos.</p>
        <form className="mt-4 space-y-4" onSubmit={handleCreateError}>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Referência da questão</label>
            <input
              value={form.question_reference}
              onChange={(event) => setForm((prev) => ({ ...prev, question_reference: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Disciplina</label>
            <select
              value={form.discipline}
              onChange={(event) => setForm((prev) => ({ ...prev, discipline: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="">Geral</option>
              {disciplines.map((discipline) => (
                <option key={discipline.id} value={discipline.id}>
                  {discipline.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Detalhes / Aprendizado</label>
            <textarea
              value={form.details}
              onChange={(event) => setForm((prev) => ({ ...prev, details: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              rows={4}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Prioridade</label>
            <select
              value={form.priority}
              onChange={(event) => setForm((prev) => ({ ...prev, priority: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="low">Baixa</option>
              <option value="medium">Média</option>
              <option value="high">Alta</option>
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-primary/90"
          >
            <NotebookPen className="h-4 w-4" /> Salvar registro
          </button>
        </form>
      </motion.aside>

      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900 md:flex-row md:items-center">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Filter className="h-4 w-4" /> Filtrar registros
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={filters.disciplineId}
              onChange={(event) => setFilters((prev) => ({ ...prev, disciplineId: event.target.value }))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="all">Todas as disciplinas</option>
              {disciplines.map((discipline) => (
                <option key={discipline.id} value={discipline.id}>
                  {discipline.name}
                </option>
              ))}
            </select>
            <select
              value={filters.priority}
              onChange={(event) => setFilters((prev) => ({ ...prev, priority: event.target.value }))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="all">Todas as prioridades</option>
              <option value="high">Alta</option>
              <option value="medium">Média</option>
              <option value="low">Baixa</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {filteredErrors.map((item) => (
            <motion.article
              key={item.id}
              layout
              className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{item.question_reference}</h3>
                  <p className="text-sm text-slate-500">{item.details}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    <Flame className="h-3 w-3" /> Prioridade {priorityLabels[item.priority]}
                  </span>
                  <button onClick={() => handleDelete(item.id)} className="text-xs text-red-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}

          {filteredErrors.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
              Nenhum erro corresponde ao filtro selecionado.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default ErrorsPage;
