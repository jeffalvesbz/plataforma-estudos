export interface Discipline {
  id: number;
  name: string;
  description: string;
  color: string;
  goal_minutes_per_week: number;
  progress: number;
}

export interface Topic {
  id: number;
  discipline: number;
  discipline_name: string;
  parent?: number | null;
  name: string;
  is_completed: boolean;
  progress: number;
}

export type SessionType = 'focus' | 'review' | 'pomodoro' | 'simulation';

export interface StudySession {
  id: number;
  discipline: number | null;
  discipline_name?: string;
  topic: number | null;
  topic_name?: string;
  session_type: SessionType;
  duration_minutes: number;
  started_at: string;
  completed_at: string | null;
  notes: string;
  pomodoro_rounds: number;
  interruptions: number;
}

export interface Simulation {
  id: number;
  title: string;
  date: string;
  score: number;
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  discipline: number | null;
}

export interface ErrorEntry {
  id: number;
  discipline: number | null;
  topic: number | null;
  question_reference: string;
  summary: string;
  details: string;
  priority: 'low' | 'medium' | 'high';
  scheduled_revision: string | null;
}

export interface Revision {
  id: number;
  discipline: number | null;
  topic: number | null;
  scheduled_for: string;
  completed_at: string | null;
  status: 'pending' | 'completed' | 'skipped';
  source_session: number | null;
}

export interface Flashcard {
  id: number;
  discipline: number | null;
  topic: number | null;
  front: string;
  back: string;
  is_starred: boolean;
  times_reviewed: number;
  last_reviewed_at: string | null;
}

export interface UserProfile {
  id: number;
  display_name: string;
  theme: 'system' | 'light' | 'dark';
  weekly_goal_minutes: number;
  notify_revisions: boolean;
  notify_pomodoro: boolean;
  pomodoro_duration: number;
  short_break_duration: number;
  long_break_duration: number;
  auto_schedule_revisions: boolean;
  preferred_intervals: number[];
}

export interface DashboardSummary {
  total_minutes_week: number;
  total_sessions: number;
  pomodoro_rounds: number;
  revision_pending: number;
  revision_completed: number;
  next_revisions: Revision[];
  recent_sessions: StudySession[];
}

export interface PlannerBlock {
  id: string;
  title: string;
  disciplineId?: number;
  day: string;
  start: string;
  end: string;
  notes?: string;
}

export interface FlashcardReviewState {
  currentIndex: number;
  showAnswer: boolean;
  deck: Flashcard[];
}
