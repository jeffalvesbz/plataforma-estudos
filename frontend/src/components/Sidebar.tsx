import { useMemo } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  AlarmClock,
  BookOpenCheck,
  CalendarCheck2,
  ChartPie,
  ClipboardList,
  Cog,
  Flashlight,
  FolderKanban,
  History,
  NotebookPen,
  Target
} from 'lucide-react';

import { useAuthStore } from '../store/useAuthStore';

const navClasses = ({ isActive }: { isActive: boolean }) =>
  [
    'flex items-center gap-3 rounded-xl px-4 py-2 text-sm font-medium transition-all',
    isActive
      ? 'bg-primary/10 text-primary dark:bg-primary/20'
      : 'text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
  ].join(' ');

export const Sidebar = () => {
  const profile = useAuthStore((state) => state.profile);

  const links = useMemo(
    () => [
      { to: '/', label: 'Dashboard', icon: ChartPie },
      { to: '/planning', label: 'Planejamento', icon: CalendarCheck2 },
      { to: '/disciplines', label: 'Disciplinas', icon: BookOpenCheck },
      { to: '/errors', label: 'Caderno de Erros', icon: NotebookPen },
      { to: '/revisions', label: 'Revisões', icon: Target },
      { to: '/pomodoro', label: 'Pomodoro', icon: AlarmClock },
      { to: '/history', label: 'Histórico', icon: History },
      { to: '/simulations', label: 'Simulados', icon: FolderKanban },
      { to: '/flashcards', label: 'Flashcards', icon: Flashlight },
      { to: '/settings', label: 'Configurações', icon: Cog }
    ],
    []
  );

  return (
    <aside className="flex h-full w-72 flex-col gap-6 border-r border-slate-200 bg-white px-6 py-8 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <Link to="/" className="flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white shadow-soft">
          <ClipboardList className="h-5 w-5" />
        </div>
        <div>
          <p className="text-lg font-semibold text-slate-900 dark:text-white">EstudoDEV</p>
          <p className="text-xs text-slate-500">Sua central de estudos inteligente</p>
        </div>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={navClasses} end={to === '/'}>
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
        <p className="text-xs uppercase tracking-wide text-slate-500">Meta semanal</p>
        <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
          {profile?.weekly_goal_minutes ?? 600} min
        </p>
        <p className="text-xs text-slate-500">
          Ajuste sua meta na aba de configurações para acompanhar o foco semanal.
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
