import { motion } from 'framer-motion';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import type { StudySession } from '../types/api';

interface DashboardChartsProps {
  sessions: StudySession[];
}

const chartDataFromSessions = (sessions: StudySession[]) => {
  const grouped = sessions.reduce<Record<string, number>>((acc, session) => {
    const day = new Date(session.started_at).toLocaleDateString('pt-BR', {
      weekday: 'short'
    });
    acc[day] = (acc[day] ?? 0) + session.duration_minutes;
    return acc;
  }, {});
  return Object.entries(grouped).map(([day, minutes]) => ({ day, minutes }));
};

export const DashboardCharts = ({ sessions }: DashboardChartsProps) => {
  const data = chartDataFromSessions(sessions);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 }}
      className="h-72 w-full rounded-2xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
    >
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Tempo estudado na semana</h3>
      <p className="text-sm text-slate-500">Atualizado automaticamente a cada sessão concluída.</p>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
            <XAxis dataKey="day" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderRadius: '0.75rem',
                border: 'none',
                color: 'white'
              }}
              formatter={(value: number) => [`${value} min`, 'Tempo']}
            />
            <Area type="monotone" dataKey="minutes" stroke="#2563eb" fill="url(#colorMinutes)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default DashboardCharts;
