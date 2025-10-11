interface TimelineItem {
  id: string;
  title: string;
  timestamp: string;
  description?: string;
}

interface TimelineProps {
  items: TimelineItem[];
}

export const Timeline = ({ items }: TimelineProps) => {
  if (!items.length) {
    return <p className="text-sm text-slate-500">Ainda não há sessões registradas nesta visão.</p>;
  }
  return (
    <div className="relative ml-2 space-y-6 border-l-2 border-slate-200 pl-6 dark:border-slate-700">
      {items.map((item) => (
        <div key={item.id} className="relative">
          <span className="absolute -left-[11px] mt-1 h-3 w-3 rounded-full border border-white bg-primary dark:border-slate-900" />
          <div className="rounded-xl bg-white p-4 shadow-soft dark:bg-slate-900">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
            <p className="text-xs text-slate-400">{item.timestamp}</p>
            {item.description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.description}</p>}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Timeline;
