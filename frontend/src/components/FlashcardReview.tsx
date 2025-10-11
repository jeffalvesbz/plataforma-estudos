import { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Repeat2, ThumbsDown, ThumbsUp } from 'lucide-react';

import { useEstudoDevStore } from '../store/useEstudoDevStore';
import { apiClient } from '../utils/api';
import type { Flashcard } from '../types/api';

interface FlashcardReviewProps {
  deck: Flashcard[];
}

export const FlashcardReview = ({ deck }: FlashcardReviewProps) => {
  const fetchFlashcards = useEstudoDevStore((state) => state.fetchFlashcards);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const current = deck[index];

  const handleReview = async (success: boolean) => {
    if (!current) return;
    await apiClient.post(`/flashcards/${current.id}/review/`, { success });
    await fetchFlashcards();
    setShowAnswer(false);
    setIndex((prev) => (prev + 1) % deck.length);
  };

  if (!current) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
        Adicione flashcards para iniciar a revisão.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white p-6 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="inline-flex items-center gap-2 self-center rounded-full bg-primary/10 px-4 py-1 text-sm font-semibold text-primary">
        <Brain className="h-4 w-4" /> Flashcard {index + 1} de {deck.length}
      </div>
      <motion.div
        key={current.id + String(showAnswer)}
        initial={{ rotateY: showAnswer ? -180 : 0, opacity: 0, scale: 0.95 }}
        animate={{ rotateY: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="min-h-[220px] cursor-pointer rounded-2xl border border-slate-200 bg-slate-50 p-8 text-left dark:border-slate-700 dark:bg-slate-800"
        onClick={() => setShowAnswer((prev) => !prev)}
      >
        <p className="text-sm font-semibold text-slate-500 uppercase">{showAnswer ? 'Resposta' : 'Pergunta'}</p>
        <p className="mt-4 text-lg font-medium text-slate-900 dark:text-white">
          {showAnswer ? current.back : current.front}
        </p>
      </motion.div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => handleReview(true)}
          className="inline-flex items-center gap-2 rounded-full bg-success/10 px-5 py-2 text-sm font-semibold text-success transition hover:bg-success/20"
        >
          <ThumbsUp className="h-4 w-4" /> Acertei
        </button>
        <button
          onClick={() => handleReview(false)}
          className="inline-flex items-center gap-2 rounded-full bg-red-100 px-5 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-200 dark:bg-red-500/10 dark:text-red-300"
        >
          <ThumbsDown className="h-4 w-4" /> Preciso revisar
        </button>
        <button
          onClick={() => setIndex((prev) => (prev + 1) % deck.length)}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary hover:text-primary dark:border-slate-700 dark:text-slate-200"
        >
          <Repeat2 className="h-4 w-4" /> Pular
        </button>
      </div>
    </div>
  );
};

export default FlashcardReview;
