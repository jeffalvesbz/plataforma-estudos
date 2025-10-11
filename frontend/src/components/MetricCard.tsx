import { ReactNode } from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon?: ReactNode;
  accent?: 'primary' | 'success' | 'slate';
}

const accentClasses: Record<NonNullable<MetricCardProps['accent']>, string> = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  slate: 'bg-slate-200 text-slate-700 dark:bg-slate-700/60 dark:text-slate-100'
};

export const MetricCard = ({ label, value, helper, icon, accent = 'primary' }: MetricCardProps) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {icon && <div className={`flex h-10 w-10 items-center justify-center rounded-full ${accentClasses[accent]}`}>{icon}</div>}
      </div>
      <p className="text-3xl font-semibold text-slate-900 dark:text-white">{value}</p>
      {helper && <p className="text-sm text-slate-500 dark:text-slate-400">{helper}</p>}
    </div>
  );
};

export default MetricCard;
