import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BellRing, Palette, TimerReset } from 'lucide-react';

import { useAuthStore } from '../store/useAuthStore';

const SettingsPage = () => {
  const profile = useAuthStore((state) => state.profile);
  const updateProfile = useAuthStore((state) => state.updateProfile);

  const [form, setForm] = useState({
    display_name: '',
    weekly_goal_minutes: 600,
    theme: 'system',
    notify_revisions: true,
    notify_pomodoro: true,
    pomodoro_duration: 25,
    short_break_duration: 5,
    long_break_duration: 15,
    preferred_intervals: '2,7,15'
  });

  useEffect(() => {
    if (profile) {
      setForm({
        display_name: profile.display_name,
        weekly_goal_minutes: profile.weekly_goal_minutes,
        theme: profile.theme,
        notify_revisions: profile.notify_revisions,
        notify_pomodoro: profile.notify_pomodoro,
        pomodoro_duration: profile.pomodoro_duration,
        short_break_duration: profile.short_break_duration,
        long_break_duration: profile.long_break_duration,
        preferred_intervals: profile.preferred_intervals.join(',') || '2,7,15'
      });
    }
  }, [profile]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const preferredIntervals = form.preferred_intervals
      .split(',')
      .map((value) => Number(value.trim()))
      .filter(Boolean);

    await updateProfile({
      display_name: form.display_name,
      weekly_goal_minutes: form.weekly_goal_minutes,
      theme: form.theme as 'light' | 'dark' | 'system',
      notify_revisions: form.notify_revisions,
      notify_pomodoro: form.notify_pomodoro,
      pomodoro_duration: form.pomodoro_duration,
      short_break_duration: form.short_break_duration,
      long_break_duration: form.long_break_duration,
      preferred_intervals: preferredIntervals
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[420px,1fr]">
      <motion.aside
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="h-fit rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Perfil e preferências</h2>
        <p className="text-sm text-slate-500">Atualize como o EstudoDEV deve personalizar sua rotina.</p>
        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Nome de exibição</label>
            <input
              value={form.display_name}
              onChange={(event) => setForm((prev) => ({ ...prev, display_name: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Meta semanal (minutos)</label>
            <input
              type="number"
              value={form.weekly_goal_minutes}
              onChange={(event) => setForm((prev) => ({ ...prev, weekly_goal_minutes: Number(event.target.value) }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Tema</label>
            <select
              value={form.theme}
              onChange={(event) => setForm((prev) => ({ ...prev, theme: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="system">Automático</option>
              <option value="light">Claro</option>
              <option value="dark">Escuro</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.notify_revisions}
              onChange={(event) => setForm((prev) => ({ ...prev, notify_revisions: event.target.checked }))}
              className="rounded border-slate-300 text-primary focus:ring-primary"
            />
            Notificações de revisões inteligentes
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.notify_pomodoro}
              onChange={(event) => setForm((prev) => ({ ...prev, notify_pomodoro: event.target.checked }))}
              className="rounded border-slate-300 text-primary focus:ring-primary"
            />
            Alertas de Pomodoro
          </label>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Intervalos padrão de revisão (dias)</label>
            <input
              value={form.preferred_intervals}
              onChange={(event) => setForm((prev) => ({ ...prev, preferred_intervals: event.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              placeholder="2,7,15"
            />
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-primary/90"
          >
            Salvar preferências
          </button>
        </form>
      </motion.aside>

      <section className="space-y-4">
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <Palette className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Personalização visual</p>
              <p className="text-xs text-slate-500">Escolha entre temas claro, escuro ou automático conforme o sistema.</p>
            </div>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <TimerReset className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Preferências de Pomodoro</p>
              <p className="text-xs text-slate-500">Defina tempos padrão e receba alertas personalizados.</p>
            </div>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <BellRing className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Notificações inteligentes</p>
              <p className="text-xs text-slate-500">Receba alertas sobre revisões pendentes e blocos de estudo próximos.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SettingsPage;
