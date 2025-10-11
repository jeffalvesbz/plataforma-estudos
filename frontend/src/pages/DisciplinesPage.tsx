import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Plus } from 'lucide-react';

import { useEstudoDevStore } from '../store/useEstudoDevStore';
import { apiClient } from '../utils/api';
import type { Discipline, Topic } from '../types/api';

const DisciplinesPage = () => {
  const { disciplines, topics, fetchDisciplines } = useEstudoDevStore((state) => ({
    disciplines: state.disciplines,
    topics: state.topics,
    fetchDisciplines: state.fetchDisciplines
  }));

  const [form, setForm] = useState({
    name: '',
    description: '',
    color: '#2563eb'
  });

  const handleCreateDiscipline = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await apiClient.post<Discipline>('/disciplines/', form);
    setForm({ name: '', description: '', color: '#2563eb' });
    await fetchDisciplines();
  };

  const handleToggleTopic = async (topic: Topic) => {
    await apiClient.patch(`/topics/${topic.id}/`, {
      is_completed: !topic.is_completed
    });
    await fetchDisciplines();
  };

  const handleCreateTopic = async (disciplineId: number, name: string) => {
    await apiClient.post<Topic>('/topics/', {
      discipline: disciplineId,
      name
    });
    await fetchDisciplines();
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px,1fr]">
      <motion.aside
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="h-fit rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Adicionar disciplina</h2>
        <p className="text-sm text-slate-500">Crie disciplinas para organizar o edital do seu concurso.</p>
        <form className="mt-4 space-y-4" onSubmit={handleCreateDiscipline}>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Nome</label>
            <input
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Descrição</label>
            <textarea
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              rows={3}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Cor</label>
            <input
              type="color"
              value={form.color}
              onChange={(event) => setForm((prev) => ({ ...prev, color: event.target.value }))}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" /> Registrar disciplina
          </button>
        </form>
      </motion.aside>

      <section className="space-y-6">
        {disciplines.map((discipline) => (
          <motion.div
            key={discipline.id}
            layout
            className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{discipline.name}</h3>
                <p className="text-sm text-slate-500">{discipline.description || 'Sem descrição'}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm text-slate-500">
                  Meta semanal: <span className="font-semibold text-slate-900 dark:text-white">{discipline.goal_minutes_per_week} min</span>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full text-white" style={{ backgroundColor: discipline.color }}>
                  {Math.round(discipline.progress)}%
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {topics
                .filter((topic) => topic.discipline === discipline.id)
                .map((topic) => (
                  <button
                    key={topic.id}
                    onClick={() => handleToggleTopic(topic)}
                    className="flex w-full items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-left transition hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{topic.name}</p>
                      <p className="text-xs text-slate-500">Progresso: {topic.progress}%</p>
                    </div>
                    {topic.is_completed ? (
                      <CheckCircle2 className="h-5 w-5 text-success" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-400" />
                    )}
                  </button>
                ))}
              <TopicComposer onCreate={(name) => handleCreateTopic(discipline.id, name)} />
            </div>
          </motion.div>
        ))}

        {disciplines.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
            Cadastre sua primeira disciplina para montar o edital inteligente.
          </div>
        )}
      </section>
    </div>
  );
};

const TopicComposer = ({ onCreate }: { onCreate: (name: string) => void }) => {
  const [name, setName] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim());
    setName('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-3 rounded-2xl border border-dashed border-slate-300 p-3">
      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
        className="flex-1 bg-transparent text-sm text-slate-600 focus:outline-none dark:text-slate-200"
        placeholder="Adicionar tópico"
      />
      <button type="submit" className="text-sm font-semibold text-primary">
        salvar
      </button>
    </form>
  );
};

export default DisciplinesPage;
