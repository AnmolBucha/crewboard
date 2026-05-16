import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Task, TaskStatus, TaskPriority } from '../lib/database.types';
import {
  PRIORITY_CONFIG,
  STATUS_CONFIG,
  WORKFLOW_STATUSES,
  formatDate,
  isOverdue,
  normalizeWorkflowStatus,
} from '../lib/utils';
import { CheckSquare, Calendar, ExternalLink, Sparkles } from 'lucide-react';

interface TaskWithProject extends Task {
  project?: { id: string; name: string; color: string } | null;
}

export default function MyTasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<TaskWithProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<TaskStatus | ''>('');
  const [filterPriority, setFilterPriority] = useState<TaskPriority | ''>('');

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from('tasks')
        .select('*, project:projects(id, name, color)')
        .eq('assigned_to', user.id)
        .order('due_date', { ascending: true, nullsFirst: false });
      setTasks((data as TaskWithProject[]) ?? []);
      setLoading(false);
    })();
  }, [user]);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (filterStatus && normalizeWorkflowStatus(t.status) !== filterStatus) return false;
      if (filterPriority && t.priority !== filterPriority) return false;
      return true;
    });
  }, [tasks, filterStatus, filterPriority]);

  const grouped = useMemo(() => {
    const overdue = filtered.filter((t) => isOverdue(t.due_date) && t.status !== 'done');
    const upcoming = filtered.filter((t) => !isOverdue(t.due_date) && t.status !== 'done');
    const done = filtered.filter((t) => t.status === 'done');
    return { overdue, upcoming, done };
  }, [filtered]);

  return (
    <div className="p-5 lg:p-6 max-w-3xl">
      <div className="mb-6">
        <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-bg))] px-3 py-1 text-[11px] font-semibold text-[rgb(var(--theme-muted))]">
          <Sparkles size={12} className="text-[rgb(var(--theme-primary))]" />
          My Tasks
        </div>
        <h1 className="text-lg font-bold text-[rgb(var(--theme-text))]">My Tasks</h1>
        <p className="text-sm text-[rgb(var(--theme-muted))]">
          {tasks.filter((t) => t.status !== 'done').length} open tasks assigned to you
        </p>
      </div>

      <div className="mb-6 flex items-center gap-2">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as TaskStatus | '')}
          className="rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3 py-2 text-sm text-[rgb(var(--theme-text))] outline-none transition focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
        >
          <option value="">All statuses</option>
          {WORKFLOW_STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
          ))}
        </select>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value as TaskPriority | '')}
          className="rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3 py-2 text-sm text-[rgb(var(--theme-text))] outline-none transition focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
        >
          <option value="">All priorities</option>
          {(['low', 'medium', 'high', 'urgent'] as TaskPriority[]).map((p) => (
            <option key={p} value={p}>{PRIORITY_CONFIG[p].label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-4 h-14" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/5 ring-1 ring-emerald-500/10">
            <CheckSquare size={24} className="text-emerald-500" />
          </div>
          <h3 className="mb-1 text-sm font-bold text-[rgb(var(--theme-text))]">You're all caught up!</h3>
          <p className="text-xs text-[rgb(var(--theme-muted))]">
            {tasks.length === 0
              ? 'No tasks assigned to you right now.'
              : 'No tasks match the current filters'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.overdue.length > 0 && (
            <Section title="Overdue" color="text-red-500" tasks={grouped.overdue} />
          )}
          {grouped.upcoming.length > 0 && (
            <Section title="Upcoming" color="text-[rgb(var(--theme-text))]" tasks={grouped.upcoming} />
          )}
          {grouped.done.length > 0 && (
            <Section title="Completed" color="text-[rgb(var(--theme-muted))]" tasks={grouped.done} />
          )}
        </div>
      )}
    </div>
  );
}

function Section({ title, color, tasks }: { title: string; color: string; tasks: TaskWithProject[] }) {
  return (
    <div>
      <h2 className={`mb-2.5 text-xs font-bold uppercase tracking-wider ${color}`}>{title}</h2>
      <div className="overflow-hidden rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))]">
        {tasks.map((task, i) => {
          const priority = PRIORITY_CONFIG[task.priority];
          const status = STATUS_CONFIG[normalizeWorkflowStatus(task.status)];
          const overdue = isOverdue(task.due_date);
          return (
            <div
              key={task.id}
              className={`flex items-center gap-3 px-4 py-3 ${
                i < tasks.length - 1 ? 'border-b border-[rgb(var(--theme-border))]/50' : ''
              } hover:bg-[rgb(var(--theme-bg))] transition-colors`}
            >
              <span className={`h-2 w-2 shrink-0 rounded-full ${priority.dot}`} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-[rgb(var(--theme-text))]">{task.title}</p>
                {task.project && (
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: task.project.color }} />
                    <span className="text-xs text-[rgb(var(--theme-muted))]">{task.project.name}</span>
                  </div>
                )}
              </div>
              {task.due_date && (
                <span className={`flex items-center gap-1 text-xs whitespace-nowrap ${overdue ? 'text-red-500' : 'text-[rgb(var(--theme-muted))]'}`}>
                  <Calendar size={11} />
                  {formatDate(task.due_date)}
                </span>
              )}
              <span className={`rounded-lg px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap ${status.color} ${status.bg}`}>
                {status.label}
              </span>
              {task.project && (
                <Link
                  to={`/projects/${task.project.id}`}
                  className="text-[rgb(var(--theme-muted))] transition-colors hover:text-[rgb(var(--theme-text))]"
                >
                  <ExternalLink size={13} />
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
