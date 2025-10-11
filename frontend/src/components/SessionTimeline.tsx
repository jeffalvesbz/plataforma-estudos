import { useMemo } from 'react';
import { Timeline } from './ui/Timeline';
import type { StudySession } from '../types/api';

interface SessionTimelineProps {
  sessions: StudySession[];
}

export const SessionTimeline = ({ sessions }: SessionTimelineProps) => {
  const items = useMemo(
    () =>
      sessions.map((session) => ({
        id: session.id.toString(),
        title: `${session.session_type.toUpperCase()} - ${session.duration_minutes} min`,
        timestamp: new Date(session.started_at).toLocaleString('pt-BR'),
        description: session.notes || 'Sessão registrada automaticamente ao encerrar o cronômetro.'
      })),
    [sessions]
  );

  return <Timeline items={items} />;
};

export default SessionTimeline;
