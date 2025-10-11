import { FormEvent, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

import { useEstudoDevStore } from '../store/useEstudoDevStore';
import { apiClient } from '../utils/api';
import type { Simulation } from '../types/api';

const SimulationsPage = () => {
  const { simulations, disciplines, fetchSimulations } = useEstudoDevStore((state) => ({
    simulations: state.simulations,
    disciplines: state.disciplines,
    fetchSimulations: state.fetchSimulations
  }));

  const [form, setForm] = useState({
    title: '',
    discipline: '',
    date: new Date().toISOString().slice(0, 10),
    score: '',
    total_questions: '',
    correct_answers: '',
    incorrect_answers: ''
  });

  const averages = useMemo(() => {
    if (!simulations.length) {
      return {
        averageScore: 0,
        averageHitRate: 0
      };
    }
    const totalScore = simulations.reduce((acc, simulation) => acc + Number(simulation.score), 0);
    const averageScore = Number((totalScore / simulations.length).toFixed(1));
    const hitRate = simulations.reduce((acc, simulation) => {
      const total = simulation.total_questions || 1;
      return acc + (simulation.correct_answers / total) * 100;
    }, 0);
    const averageHitRate = Number((hitRate / simulations.length).toFixed(1));
    return { averageScore, averageHitRate };
  }, [simulations]);

  const handleCreateSimulation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await apiClient.post<Simulation>('/simulations/', {
      ...form,
      discipline: form.discipline || null,
      score: Number(form.score),
      total_questions: Number(form.total_questions),
      correct_answers: Number(form.correct_answers),
      incorrect_answers: Number(form.incorrect_answers)
    });
    setForm({ title: '', discipline: '', date: new Date().toISOString().slice(0, 10), score: '', total_questions: '', correct_answers: '', incorrect_answers: '' });
    await fetchSimulations();
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px,1fr]">
      <motion.aside
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="h-fit rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Registrar simulado</h2>
        <p className="text-sm text-slate-500">Controle desempenho por prova e acompanhe sua evolução.</p>
        <form className="mt-4 space-y-4" onSubmit={handleCreateSimulation}>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Título</label>
            <input
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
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
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Data</label>
              <input
                type="date"
                value={form.date}
                onChange={(event) => setForm((prev) => ({ ...prev, date: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Nota</label>
              <input
                type="number"
                step="0.1"
                value={form.score}
                onChange={(event) => setForm((prev) => ({ ...prev, score: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Questões</label>
              <input
                type="number"
                value={form.total_questions}
                onChange={(event) => setForm((prev) => ({ ...prev, total_questions: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Acertos</label>
              <input
                type="number"
                value={form.correct_answers}
                onChange={(event) => setForm((prev) => ({ ...prev, correct_answers: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Erros</label>
              <input
                type="number"
                value={form.incorrect_answers}
                onChange={(event) => setForm((prev) => ({ ...prev, incorrect_answers: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" /> Salvar simulado
          </button>
        </form>
      </motion.aside>

      <section className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Média de notas</p>
            <p className="text-3xl font-bold text-primary">{averages.averageScore}</p>
            <p className="text-xs text-slate-500">Considerando todos os simulados registrados</p>
          </div>
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Taxa média de acerto</p>
            <p className="text-3xl font-bold text-success">{averages.averageHitRate}%</p>
            <p className="text-xs text-slate-500">Calculada sobre o total de questões</p>
          </div>
        </div>

        {simulations.map((simulation) => (
          <motion.article
            key={simulation.id}
            layout
            className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{simulation.title}</h3>
                <p className="text-sm text-slate-500">{new Date(simulation.date).toLocaleDateString('pt-BR')}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  Nota {simulation.score}
                </span>
                <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">
                  {simulation.correct_answers}/{simulation.total_questions} acertos
                </span>
              </div>
            </div>
          </motion.article>
        ))}

        {simulations.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
            Cadastre seu primeiro simulado para acompanhar a evolução.
          </div>
        )}
      </section>
    </div>
  );
};

export default SimulationsPage;
