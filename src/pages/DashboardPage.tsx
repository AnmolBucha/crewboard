import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FolderKanban, CheckSquare, AlertCircle, TrendingUp,
  ArrowRight, Clock, BarChart2, Sparkles, Users,
  Zap, Target, type LucideIcon,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useProjects } from '../contexts/ProjectContext';
import { useTheme } from '../contexts/ThemeContext';
import type { Task, ActivityLog, Profile, TaskPriority, TaskStatus } from '../lib/database.types';
import {
  formatRelative,
  PRIORITY_CONFIG,
  STATUS_CONFIG,
  WORKFLOW_STATUSES,
  formatDate,
  isOverdue,
  normalizeWorkflowStatus,
  getInitials,
  getAvatarColor,
} from '../lib/utils';
import AnimatedCounter from '../components/ui/AnimatedCounter';

interface Stats {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
}

interface ActivityItem extends ActivityLog {
  profile?: Profile;
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  suffix = '',
  color,
  accent,
  index = 0,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  sub?: string;
  suffix?: string;
  color: string;
  accent: string;
  index?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="group relative overflow-hidden rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"
    >
      <div className={`absolute inset-x-0 top-0 h-0.5 rounded-b-full ${accent}`} />
      <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[rgb(var(--theme-bg))] opacity-50" />
      <div className="relative">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[rgb(var(--theme-muted))]">
            {label}
          </span>
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${color}`}>
            <Icon size={16} />
          </div>
        </div>
        <p className="text-3xl font-bold leading-none tracking-tight text-[rgb(var(--theme-text))]">
          <AnimatedCounter value={value} suffix={suffix} />
        </p>
        {sub && (
          <p className="mt-2 text-xs font-medium text-[rgb(var(--theme-muted))]">{sub}</p>
        )}
      </div>
    </motion.div>
  );
}

function TaskRow({ task, index = 0 }: { task: Task; index?: number }) {
  const overdue = isOverdue(task.due_date);
  const priority = PRIORITY_CONFIG[task.priority];
  const status = normalizeWorkflowStatus(task.status);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
      className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all ${
        overdue
          ? 'bg-red-500/5 ring-1 ring-red-500/10'
          : 'hover:bg-[rgb(var(--theme-bg))] hover:ring-1 hover:ring-[rgb(var(--theme-border))]'
      }`}
    >
      <span className={`h-6 w-1 shrink-0 rounded-full ${priority.dot}`} />
      <p className="flex-1 truncate text-sm font-medium text-[rgb(var(--theme-text))] group-hover:text-[rgb(var(--theme-text))]">
        {task.title}
      </p>
      {task.due_date && (
        <span
          className={`hidden rounded-lg px-2 py-1 text-[11px] font-semibold sm:inline-flex ${
            overdue
              ? 'bg-red-500/10 text-red-400'
              : 'bg-[rgb(var(--theme-bg))] text-[rgb(var(--theme-muted))]'
          }`}
        >
          {formatDate(task.due_date)}
        </span>
      )}
      <span
        className={`rounded-lg px-2 py-1 text-[11px] font-bold ${STATUS_CONFIG[status].color} ${STATUS_CONFIG[status].bg}`}
      >
        {STATUS_CONFIG[status].label}
      </span>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { projects } = useProjects();
  const { theme } = useTheme();
  const [stats, setStats] = useState<Stats>({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    overdueTasks: 0,
  });
  const [projectTasks, setProjectTasks] = useState<Task[]>([]);
  const [myTasks, setMyTasks] = useState<Task[]>([]);
  const [taskOwners, setTaskOwners] = useState<Profile[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [taskSearch, setTaskSearch] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority | ''>('');
  const [taskStatus, setTaskStatus] = useState<TaskStatus | ''>('');

  const isDark = theme !== 'aurora-light';

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const projectIds = projects.map((p) => p.id);
      const projectTasksPromise = projectIds.length
        ? supabase.from('tasks').select('*').in('project_id', projectIds)
        : Promise.resolve({ data: [] as Task[], error: null });
      const activityPromise = projectIds.length
        ? supabase
            .from('activity_log')
            .select('*, profile:profiles(*)')
            .in('project_id', projectIds)
            .order('created_at', { ascending: false })
            .limit(8)
        : Promise.resolve({ data: [] as ActivityItem[], error: null });
      const myTasksPromise = supabase
        .from('tasks')
        .select('*')
        .eq('assigned_to', user.id)
        .neq('status', 'done')
        .order('due_date', { ascending: true })
        .limit(6);

      const [
        { data: allTasks, error: tasksError },
        { data: activityData, error: activityError },
        { data: myTasksData, error: myTasksError },
      ] = await Promise.all([projectTasksPromise, activityPromise, myTasksPromise]);

      if (tasksError || activityError || myTasksError) {
        throw tasksError || activityError || myTasksError;
      }

      const tasks = allTasks ?? [];
      const assignedIds = Array.from(
        new Set(tasks.map((task) => task.assigned_to).filter(Boolean))
      ) as string[];
      const { data: owners, error: ownersError } = assignedIds.length
        ? await supabase.from('profiles').select('*').in('id', assignedIds)
        : { data: [] as Profile[], error: null };
      if (ownersError) throw ownersError;

      const now = new Date().toISOString().split('T')[0];
      const overdue = tasks.filter(
        (t) => t.due_date && t.due_date < now && t.status !== 'done'
      ).length;

      setStats({
        totalProjects: projects.length,
        totalTasks: tasks.length,
        completedTasks: tasks.filter((t) => t.status === 'done').length,
        overdueTasks: overdue,
      });

      setMyTasks(myTasksData ?? []);
      setProjectTasks(tasks);
      setTaskOwners((owners as Profile[]) ?? []);
      setActivity((activityData as ActivityItem[]) ?? []);
    } catch {
      setError('Dashboard data could not be loaded. Please refresh or try again later.');
    } finally {
      setLoading(false);
    }
  }, [user, projects]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const productivity =
    stats.totalTasks > 0
      ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
      : 0;

  const statusData = WORKFLOW_STATUSES.map((status) => ({
    name: STATUS_CONFIG[status].label,
    value: projectTasks.filter(
      (task) => normalizeWorkflowStatus(task.status) === status
    ).length,
    fill:
      status === 'done'
        ? '#10B981'
        : status === 'in_progress'
          ? '#6366F1'
          : '#64748B',
  })).filter((item) => item.value > 0);

  const tasksPerUserData = taskOwners
    .map((owner) => ({
      id: owner.id,
      name: owner.full_name || owner.email,
      count: projectTasks.filter((task) => task.assigned_to === owner.id).length,
      color: getAvatarColor(owner.full_name || owner.email),
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const filteredMyTasks = myTasks.filter((task) => {
    const query = taskSearch.trim().toLowerCase();
    const matchesSearch =
      !query ||
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query) ||
      task.tags.some((tag) => tag.toLowerCase().includes(query));
    const matchesPriority = !taskPriority || task.priority === taskPriority;
    const matchesStatus =
      !taskStatus || normalizeWorkflowStatus(task.status) === taskStatus;
    return matchesSearch && matchesPriority && matchesStatus;
  });

  const projectBarData = projects.slice(0, 6).map((p) => ({
    name: p.name.length > 12 ? `${p.name.slice(0, 12)}...` : p.name,
    tasks: p.task_count,
    done: p.completed_count,
    color: p.color,
  }));

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5"
            >
              <div className="mb-3 h-3 w-20 rounded bg-[rgb(var(--theme-border))]" />
              <div className="h-8 w-12 rounded bg-[rgb(var(--theme-border))]" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-5 lg:p-7">
      {error && (
        <div className="rounded-xl border border-red-200/50 bg-red-500/5 px-4 py-3 text-sm text-red-500">
          {error}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-6 shadow-sm"
      >
        <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[rgb(var(--theme-primary))]/5 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-bg))] px-3 py-1 text-[11px] font-semibold text-[rgb(var(--theme-muted))]">
              <Sparkles size={12} className="text-[rgb(var(--theme-primary))]" />
              Workspace Overview
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[rgb(var(--theme-text))] sm:text-3xl">
              {new Date().getHours() < 12
                ? 'Good morning'
                : new Date().getHours() < 18
                  ? 'Good afternoon'
                  : 'Good evening'}
              , {user?.user_metadata?.full_name?.split(' ')[0] || 'there'}
            </h1>
            <p className="mt-1 max-w-xl text-sm text-[rgb(var(--theme-muted))]">
              Here&apos;s your team productivity snapshot for today.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={FolderKanban}
          label="Total Projects"
          value={stats.totalProjects}
          sub={`${projects.filter((p) => p.member_count > 1).length} collaborative`}
          color="bg-[rgb(var(--theme-primary))]/10 text-[rgb(var(--theme-primary))]"
          accent="bg-[rgb(var(--theme-primary))]"
          index={0}
        />
        <StatCard
          icon={CheckSquare}
          label="Tasks Done"
          value={stats.completedTasks}
          sub={`of ${stats.totalTasks} total tasks`}
          color="bg-emerald-500/10 text-emerald-500"
          accent="bg-emerald-500"
          index={1}
        />
        <StatCard
          icon={AlertCircle}
          label="Overdue"
          value={stats.overdueTasks}
          sub="need attention"
          color={
            stats.overdueTasks > 0
              ? 'bg-red-500/10 text-red-500'
              : 'bg-[rgb(var(--theme-bg))] text-[rgb(var(--theme-muted))]'
          }
          accent={stats.overdueTasks > 0 ? 'bg-red-500' : 'bg-[rgb(var(--theme-border))]'}
          index={2}
        />
        <StatCard
          icon={TrendingUp}
          label="Productivity"
          value={productivity}
          sub="completion rate"
          suffix="%"
          color="bg-amber-500/10 text-amber-500"
          accent="bg-amber-500"
          index={3}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5 shadow-sm lg:col-span-2"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[rgb(var(--theme-text))]">
                Project Progress
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[rgb(var(--theme-muted))]">
                Tasks completed per project
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--theme-primary))]/5 text-[rgb(var(--theme-primary))] ring-1 ring-[rgb(var(--theme-primary))]/10">
              <BarChart2 size={15} />
            </div>
          </div>
          {projectBarData.length > 0 ? (
            <div className="rounded-xl bg-[rgb(var(--theme-bg))] px-2 pt-4">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={projectBarData} barSize={14} barGap={6}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#94A3B8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#94A3B8' }}
                    axisLine={false}
                    tickLine={false}
                    width={24}
                  />
                  <Tooltip
                    contentStyle={{
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 12,
                      fontSize: 12,
                      background: isDark ? '#1A1F3A' : '#FFFFFF',
                      color: isDark ? '#E2E8F0' : '#0F172A',
                    }}
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.03)' : '#F8FAFC' }}
                  />
                  <Bar
                    dataKey="tasks"
                    fill={isDark ? '#2A2F52' : '#CBD5E1'}
                    radius={[6, 6, 0, 0]}
                    name="Total"
                  />
                  <Bar
                    dataKey="done"
                    fill="rgb(var(--theme-primary))"
                    radius={[6, 6, 0, 0]}
                    name="Done"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-44 flex-col items-center justify-center text-[rgb(var(--theme-muted))]">
              <BarChart2 size={32} className="mb-2 opacity-30" />
              <p className="text-sm">No projects yet</p>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="relative overflow-hidden rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5 shadow-sm"
        >
          <div className="absolute inset-x-5 top-0 h-0.5 rounded-b-full bg-[rgb(var(--theme-primary))]" />
          <h3 className="mb-1 text-base font-bold text-[rgb(var(--theme-text))]">Task Status</h3>
          <p className="mb-4 text-xs font-medium text-[rgb(var(--theme-muted))]">
            Distribution across workflow
          </p>
          {stats.totalTasks > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie
                    data={statusData}
                    innerRadius={48}
                    outerRadius={68}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {statusData.map((entry) => (
                  <div
                    key={entry.name}
                    className="flex items-center gap-2 rounded-xl bg-[rgb(var(--theme-bg))] px-3 py-2"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: entry.fill }}
                    />
                    <span className="text-xs text-[rgb(var(--theme-muted))]">
                      {entry.name}
                    </span>
                    <span className="ml-auto text-xs font-bold text-[rgb(var(--theme-text))]">
                      {entry.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex h-44 flex-col items-center justify-center text-[rgb(var(--theme-muted))]">
              <Target size={28} className="mb-2 opacity-30" />
              <p className="text-sm">No data yet</p>
            </div>
          )}
        </motion.div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5 shadow-sm"
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[rgb(var(--theme-text))]">
                Assigned to Me
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[rgb(var(--theme-muted))]">
                Open tasks requiring your attention
              </p>
            </div>
            <Link
              to="/tasks"
              className="flex shrink-0 items-center gap-1 rounded-xl bg-[rgb(var(--theme-primary))]/5 px-3 py-1.5 text-xs font-semibold text-[rgb(var(--theme-primary))] transition hover:bg-[rgb(var(--theme-primary))]/10"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div
            className={`mb-4 grid grid-cols-1 gap-2 rounded-xl p-2 sm:grid-cols-3 ${
              isDark ? 'bg-[rgb(var(--theme-bg))]' : 'bg-[rgb(var(--theme-bg))]'
            }`}
          >
            <input
              value={taskSearch}
              onChange={(e) => setTaskSearch(e.target.value)}
              placeholder="Search tasks..."
              className="rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3 py-2 text-xs text-[rgb(var(--theme-text))] outline-none transition focus:border-[rgb(var(--theme-primary))] focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20 sm:col-span-1"
            />
            <select
              value={taskStatus}
              onChange={(e) => setTaskStatus(e.target.value as TaskStatus | '')}
              className="rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3 py-2 text-xs text-[rgb(var(--theme-text))] outline-none transition focus:border-[rgb(var(--theme-primary))] focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
            >
              <option value="">All statuses</option>
              {WORKFLOW_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_CONFIG[status].label}
                </option>
              ))}
            </select>
            <select
              value={taskPriority}
              onChange={(e) => setTaskPriority(e.target.value as TaskPriority | '')}
              className="rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3 py-2 text-xs text-[rgb(var(--theme-text))] outline-none transition focus:border-[rgb(var(--theme-primary))] focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
            >
              <option value="">All priorities</option>
              {(['low', 'medium', 'high', 'urgent'] as TaskPriority[]).map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_CONFIG[p].label}
                </option>
              ))}
            </select>
          </div>
          {filteredMyTasks.length === 0 ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/5 ring-1 ring-emerald-500/10">
                <CheckSquare size={22} className="text-emerald-500" />
              </div>
              <p className="text-sm font-medium text-[rgb(var(--theme-text))]">
                {myTasks.length === 0
                  ? "You're all caught up!"
                  : 'No assigned tasks match the filters'}
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--theme-muted))]">
                {myTasks.length === 0
                  ? 'Enjoy the quiet and maybe help a teammate?'
                  : 'Try adjusting your search or filters'}
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredMyTasks.map((task, i) => (
                <TaskRow key={task.id} task={task} index={i} />
              ))}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5 shadow-sm"
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[rgb(var(--theme-text))]">
                Tasks Per User
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[rgb(var(--theme-muted))]">
                Assigned workload
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/5 text-emerald-500 ring-1 ring-emerald-500/10">
              <Users size={15} />
            </div>
          </div>
          {tasksPerUserData.length === 0 ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgb(var(--theme-bg))]">
                <Users size={22} className="text-[rgb(var(--theme-muted))]" />
              </div>
              <p className="text-sm text-[rgb(var(--theme-muted))]">
                No assigned tasks yet
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--theme-muted))]/60">
                Tasks will appear here as you assign them
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasksPerUserData.map((item) => {
                const max = Math.max(
                  ...tasksPerUserData.map((row) => row.count),
                  1
                );
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <div
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: item.color }}
                        >
                          {getInitials(item.name)}
                        </div>
                        <span className="truncate text-sm font-medium text-[rgb(var(--theme-text))]">
                          {item.name}
                        </span>
                      </div>
                      <span className="rounded-lg bg-[rgb(var(--theme-bg))] px-2 py-0.5 text-xs font-bold text-[rgb(var(--theme-text))]">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[rgb(var(--theme-border))]">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${Math.max(
                            (item.count / max) * 100,
                            6
                          )}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5 shadow-sm"
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[rgb(var(--theme-text))]">
                Recent Activity
              </h3>
              <p className="mt-0.5 text-xs font-medium text-[rgb(var(--theme-muted))]">
                Latest updates
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--theme-bg))] text-[rgb(var(--theme-muted))] ring-1 ring-[rgb(var(--theme-border))]">
              <Zap size={15} />
            </div>
          </div>
          {activity.length === 0 ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgb(var(--theme-bg))]">
                <Clock size={22} className="text-[rgb(var(--theme-muted))]" />
              </div>
              <p className="text-sm text-[rgb(var(--theme-muted))]">
                No activity yet
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--theme-muted))]/60">
                Start creating tasks and activity will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {activity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-[rgb(var(--theme-bg))]"
                >
                  <div
                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-[rgb(var(--theme-card))]"
                    style={{
                      backgroundColor: getAvatarColor(
                        item.profile?.full_name || 'U'
                      ),
                    }}
                  >
                    {getInitials(item.profile?.full_name || 'U')}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[rgb(var(--theme-text))]">
                      <span className="font-semibold">
                        {item.profile?.full_name || 'Someone'}
                      </span>{' '}
                      {item.action}
                      {(item.meta as { title?: string })?.title && (
                        <>
                          {' '}
                          &ldquo;
                          {(item.meta as { title: string }).title}
                          &rdquo;
                        </>
                      )}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[rgb(var(--theme-muted))]">
                      {formatRelative(item.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
