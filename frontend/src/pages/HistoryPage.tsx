import { useMemo, useState } from 'react';
import { FileDown, Filter, Search } from 'lucide-react';
import dayjs from 'dayjs';

import SessionTimeline from '../components/SessionTimeline';
import { useEstudoDevStore } from '../store/useEstudoDevStore';
import { apiClient } from '../utils/api';

const HistoryPage = () => {
  const sessions = useEstudoDevStore((state) => state.sessions);
  const [filters, setFilters] = useState({
    query: '',
    start: '',
    end: ''
  });

  const filtered = useMemo(() => {
    return sessions.filter((session) => {
      const matchesQuery = filters.query
        ? session.notes?.toLowerCase().includes(filters.query.toLowerCase()) ||
          session.session_type.toLowerCase().includes(filters.query.toLowerCase())
        : true;
      const startOk = filters.start ? dayjs(session.started_at).isAfter(dayjs(filters.start).subtract(1, 'day')) : true;
      const endOk = filters.end ? dayjs(session.started_at).isBefore(dayjs(filters.end).add(1, 'day')) : true;
      return matchesQuery && startOk && endOk;
    });
  }, [sessions, filters]);

  const handleExport = async (format: 'csv' | 'pdf') => {
    const response = await apiClient.get(`/history/export/${format}/`, {
      params: {
        start_date: filters.start || undefined,
        end_date: filters.end || undefined
      },
      responseType: 'blob'
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `historico_estudodev.${format}`);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Histórico de sessões</h2>
            <p className="text-sm text-slate-500">Filtre e exporte seus dados de estudo em CSV ou PDF.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleExport('csv')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary hover:text-primary dark:border-slate-700 dark:text-slate-200"
            >
              <FileDown className="h-4 w-4" /> Exportar CSV
            </button>
            <button
              onClick={() => handleExport('pdf')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-primary hover:text-primary dark:border-slate-700 dark:text-slate-200"
            >
              <FileDown className="h-4 w-4" /> Exportar PDF
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={filters.query}
              onChange={(event) => setFilters((prev) => ({ ...prev, query: event.target.value }))}
              className="flex-1 bg-transparent focus:outline-none"
              placeholder="Buscar por tipo ou anotação"
            />
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
            <Filter className="h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={filters.start}
              onChange={(event) => setFilters((prev) => ({ ...prev, start: event.target.value }))}
              className="flex-1 bg-transparent focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
            <Filter className="h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={filters.end}
              onChange={(event) => setFilters((prev) => ({ ...prev, end: event.target.value }))}
              className="flex-1 bg-transparent focus:outline-none"
            />
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300">
            {filtered.length} sessões encontradas
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <SessionTimeline sessions={filtered} />
      </section>
    </div>
  );
};

export default HistoryPage;
