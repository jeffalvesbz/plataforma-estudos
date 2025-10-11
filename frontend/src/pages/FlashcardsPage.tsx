import { FormEvent, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Star } from 'lucide-react';

import FlashcardReview from '../components/FlashcardReview';
import { useEstudoDevStore } from '../store/useEstudoDevStore';
import { apiClient } from '../utils/api';
import type { Flashcard } from '../types/api';

const FlashcardsPage = () => {
  const { flashcards, disciplines, fetchFlashcards } = useEstudoDevStore((state) => ({
    flashcards: state.flashcards,
    disciplines: state.disciplines,
    fetchFlashcards: state.fetchFlashcards
  }));

  const [form, setForm] = useState({
    discipline: '',
    front: '',
    back: '',
    is_starred: false
  });

  const starred = useMemo(() => flashcards.filter((card) => card.is_starred), [flashcards]);

  const handleCreateFlashcard = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await apiClient.post<Flashcard>('/flashcards/', {
      ...form,
      discipline: form.discipline || null
    });
    setForm({ discipline: '', front: '', back: '', is_starred: false });
    await fetchFlashcards();
  };

  const handleToggleStar = async (card: Flashcard) => {
    await apiClient.patch(`/flashcards/${card.id}/`, {
      is_starred: !card.is_starred
    });
    await fetchFlashcards();
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px,1fr]">
      <motion.aside
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="h-fit rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Novo flashcard</h2>
        <p className="text-sm text-slate-500">Construa revisões rápidas para memorização ativa.</p>
        <form className="mt-4 space-y-4" onSubmit={handleCreateFlashcard}>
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
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Frente</label>
            <textarea
              value={form.front}
              onChange={(event) => setForm((prev) => ({ ...prev, front: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              rows={3}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Verso</label>
            <textarea
              value={form.back}
              onChange={(event) => setForm((prev) => ({ ...prev, back: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              rows={4}
              required
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.is_starred}
              onChange={(event) => setForm((prev) => ({ ...prev, is_starred: event.target.checked }))}
              className="rounded border-slate-300 text-primary focus:ring-primary"
            />
            Destacar flashcard
          </label>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-primary/90"
          >
            <BookOpen className="h-4 w-4" /> Salvar flashcard
          </button>
        </form>
      </motion.aside>

      <section className="space-y-4">
        <FlashcardReview deck={starred.length ? starred : flashcards} />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {flashcards.map((card) => (
            <motion.div
              key={card.id}
              layout
              className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{card.front}</p>
                <button onClick={() => handleToggleStar(card)} className={card.is_starred ? 'text-primary' : 'text-slate-400'}>
                  <Star className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm text-slate-500">{card.back}</p>
              <p className="text-xs text-slate-400">Revisado {card.times_reviewed}x</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default FlashcardsPage;
