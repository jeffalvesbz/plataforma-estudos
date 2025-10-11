import { motion } from 'framer-motion';
import { Bell, Moon, Sun, UserCircle2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { useAuthStore } from '../store/useAuthStore';
import { useTheme } from '../hooks/useTheme';

const transitions = {
  layout: { type: 'spring', stiffness: 120, damping: 18 }
};

export const TopBar = () => {
  const profile = useAuthStore((state) => state.profile);
  const logout = useAuthStore((state) => state.logout);
  const { theme, setTheme } = useTheme();
  const [showMenu, setShowMenu] = useState(false);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  }, []);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <motion.header
      layout
      transition={transitions.layout}
      className="flex items-center justify-between border-b border-slate-200 bg-white/80 px-10 py-6 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80"
    >
      <div>
        <p className="text-sm text-slate-500">{greeting},</p>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
          {profile?.display_name || 'Bem-vindo ao EstudoDEV'}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          aria-label="Alternar tema"
        >
          {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
        <button className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Bell className="h-4 w-4" />
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-success text-[10px] text-white">
            3
          </span>
        </button>
        <div className="relative">
          <button
            onClick={() => setShowMenu((value) => !value)}
            className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
          >
            <UserCircle2 className="h-5 w-5" />
            <span>{profile?.display_name || 'Aluno DEV'}</span>
          </button>
          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <button
                onClick={logout}
                className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Sair
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.header>
  );
};

export default TopBar;
