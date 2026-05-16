import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, ArrowLeft, Trash2, UserPlus, Search, CheckSquare,
} from 'lucide-react';
import { useProjects } from '../contexts/ProjectContext';
import { useTasks } from '../contexts/TaskContext';
import { useAuth } from '../contexts/AuthContext';
import KanbanBoard from '../components/tasks/KanbanBoard';
import TaskModal from '../components/tasks/TaskModal';
import type { TaskPriority, TaskStatus } from '../lib/database.types';
import {
  getInitials,
  getAvatarColor,
  PRIORITY_CONFIG,
  normalizeWorkflowStatus,
} from '../lib/utils';
import toast from 'react-hot-toast';

type Tab = 'board' | 'members' | 'settings';

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    currentProject,
    members,
    fetchProject,
    updateProject,
    deleteProject,
    inviteMember,
    removeMember,
  } = useProjects();
  const { tasks, fetchTasks, loadingTasks } = useTasks();
  const [activeTab, setActiveTab] = useState<Tab>('board');
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  const [taskSearch, setTaskSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState<TaskPriority | ''>('');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | ''>('');
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState('');

  const isAdmin = members.find((m) => m.user_id === user?.id)?.role === 'admin';

  useEffect(() => {
    if (id) {
      fetchProject(id);
      fetchTasks(id);
    }
  }, [id, fetchProject, fetchTasks]);

  useEffect(() => {
    if (currentProject) {
      setNameValue(currentProject.name);
    }
  }, [currentProject]);

  const handleInvite = async () => {
    if (!inviteEmail.trim() || !id) return;
    setInviting(true);
    await inviteMember(id, inviteEmail.trim());
    setInviting(false);
    setInviteEmail('');
  };

  const handleDeleteProject = async () => {
    if (!id) return;
    if (window.confirm(`Delete "${currentProject?.name}"? This will remove all tasks.`)) {
      await deleteProject(id);
      toast.success('Project deleted');
      navigate('/projects');
    }
  };

  const handleSaveName = async () => {
    if (!id || !nameValue.trim()) return;
    await updateProject(id, { name: nameValue });
    setEditingName(false);
    toast.success('Project updated');
  };

  if (!currentProject) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 rounded bg-[rgb(var(--theme-border))]" />
          <div className="h-4 w-96 rounded bg-[rgb(var(--theme-border))]" />
        </div>
      </div>
    );
  }

  const pct =
    currentProject.task_count > 0
      ? Math.round((currentProject.completed_count / currentProject.task_count) * 100)
      : 0;

  const filteredTasks = tasks.filter((task) => {
    const query = taskSearch.trim().toLowerCase();
    const matchesSearch =
      !query ||
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query) ||
      task.tags.some((tag) => tag.toLowerCase().includes(query));
    const matchesPriority = !filterPriority || task.priority === filterPriority;
    const matchesStatus =
      !filterStatus || normalizeWorkflowStatus(task.status) === filterStatus;
    return matchesSearch && matchesPriority && matchesStatus;
  });

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-5 pt-5 pb-0 lg:px-6">
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/projects')}
              className="rounded-lg p-1.5 text-[rgb(var(--theme-muted))] transition-colors hover:bg-[rgb(var(--theme-bg))] hover:text-[rgb(var(--theme-text))]"
            >
              <ArrowLeft size={16} />
            </button>
            <div
              className="h-9 w-9 shrink-0 rounded-xl"
              style={{ backgroundColor: currentProject.color }}
            />
            <div>
              {editingName && isAdmin ? (
                <input
                  value={nameValue}
                  onChange={(e) => setNameValue(e.target.value)}
                  onBlur={handleSaveName}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  className="border-b-2 border-[rgb(var(--theme-primary))] bg-transparent text-base font-bold text-[rgb(var(--theme-text))] outline-none"
                  autoFocus
                />
              ) : (
                <h1
                  className={`text-base font-bold text-[rgb(var(--theme-text))] ${
                    isAdmin ? 'cursor-pointer hover:text-[rgb(var(--theme-primary))]' : ''
                  }`}
                  onClick={() => isAdmin && setEditingName(true)}
                >
                  {currentProject.name}
                </h1>
              )}
              <p className="text-xs text-[rgb(var(--theme-muted))]">
                {currentProject.description || 'No description'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center -space-x-1.5 sm:flex">
              {members.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[rgb(var(--theme-surface))] text-xs font-bold text-white"
                  style={{ backgroundColor: getAvatarColor(m.profile.full_name) }}
                  title={m.profile.full_name}
                >
                  {getInitials(m.profile.full_name)}
                </div>
              ))}
              {members.length > 4 && (
                <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[rgb(var(--theme-surface))] bg-[rgb(var(--theme-border))] text-xs text-[rgb(var(--theme-muted))]">
                  +{members.length - 4}
                </div>
              )}
            </div>

            {isAdmin && (
              <button
                onClick={() => setNewTaskOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-[rgb(var(--theme-primary))] px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-[rgb(var(--theme-primary))]/20 transition-all hover:opacity-90"
              >
                <Plus size={13} />
                Add Task
              </button>
            )}
          </div>
        </div>

        <div className="mb-4">
          <div className="mb-1.5 flex items-center justify-between text-xs text-[rgb(var(--theme-muted))]">
            <span>
              <CheckSquare size={12} className="mr-1 inline-block" />
              {currentProject.completed_count} of {currentProject.task_count} tasks done
            </span>
            <span className="font-bold">{pct}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[rgb(var(--theme-border))]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${pct}%`,
                backgroundColor: currentProject.color,
              }}
            />
          </div>
        </div>

        <div className="flex gap-0 -mb-px">
          {((isAdmin ? ['board', 'members', 'settings'] : ['board', 'members']) as Tab[]).map(
            (tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`border-b-2 px-4 py-2.5 text-sm font-medium capitalize transition-colors ${
                  activeTab === tab
                    ? 'border-[rgb(var(--theme-primary))] text-[rgb(var(--theme-primary))]'
                    : 'border-transparent text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))]'
                }`}
              >
                {tab === 'board'
                  ? 'Board'
                  : tab === 'members'
                    ? `Members (${members.length})`
                    : 'Settings'}
              </button>
            )
          )}
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === 'board' && (
            <motion.div
              key="board"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="h-full overflow-auto p-5 lg:p-6"
            >
              <div className="mb-4 flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3 py-1.5">
                  <Search size={12} className="text-[rgb(var(--theme-muted))]" />
                  <input
                    value={taskSearch}
                    onChange={(e) => setTaskSearch(e.target.value)}
                    placeholder="Search tasks"
                    className="w-36 bg-transparent text-xs text-[rgb(var(--theme-text))] placeholder-[rgb(var(--theme-muted))] outline-none"
                  />
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as TaskStatus | '')}
                  className="rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-2.5 py-1.5 text-xs text-[rgb(var(--theme-text))] outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
                >
                  <option value="">All statuses</option>
                  {(['todo', 'in_progress', 'done'] as TaskStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {s === 'todo' ? 'To Do' : s === 'in_progress' ? 'In Progress' : 'Done'}
                    </option>
                  ))}
                </select>
                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value as TaskPriority | '')}
                  className="rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-2.5 py-1.5 text-xs text-[rgb(var(--theme-text))] outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
                >
                  <option value="">All priorities</option>
                  {(['low', 'medium', 'high', 'urgent'] as const).map((p) => (
                    <option key={p} value={p}>
                      {PRIORITY_CONFIG[p].label}
                    </option>
                  ))}
                </select>
                <span className="ml-2 text-xs text-[rgb(var(--theme-muted))]">
                  {filteredTasks.length} of {tasks.length} task
                  {tasks.length !== 1 ? 's' : ''}
                </span>
              </div>

              {loadingTasks ? (
                <div className="flex gap-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="w-64 shrink-0">
                      <div className="mb-0.5 h-8 animate-pulse rounded-t-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))]" />
                      <div className="min-h-32 animate-pulse rounded-b-xl border border-t-0 border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-bg))] p-2 space-y-2">
                        {i < 2 && (
                          <div className="h-20 rounded-lg border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))]" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <KanbanBoard
                  projectId={currentProject.id}
                  members={members}
                  tasks={filteredTasks}
                  currentUserId={user?.id}
                  isAdmin={Boolean(isAdmin)}
                />
              )}
            </motion.div>
          )}

          {activeTab === 'members' && (
            <motion.div
              key="members"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="p-5 lg:p-6 max-w-2xl"
            >
              {isAdmin && (
                <div className="mb-5 rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5">
                  <h3 className="mb-3 text-sm font-bold text-[rgb(var(--theme-text))]">
                    Invite member
                  </h3>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      placeholder="colleague@company.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleInvite()}
                      className="flex-1 rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3.5 py-2 text-sm text-[rgb(var(--theme-text))] transition placeholder-[rgb(var(--theme-muted))] focus:border-[rgb(var(--theme-primary))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
                    />
                    <button
                      onClick={handleInvite}
                      disabled={inviting || !inviteEmail.trim()}
                      className="flex items-center gap-1.5 rounded-xl bg-[rgb(var(--theme-primary))] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[rgb(var(--theme-primary))]/20 transition-all hover:opacity-90 disabled:opacity-60"
                    >
                      {inviting ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      ) : (
                        <>
                          <UserPlus size={13} />
                          Invite
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="overflow-hidden rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))]">
                <div className="border-b border-[rgb(var(--theme-border))] px-4 py-3">
                  <h3 className="text-sm font-bold text-[rgb(var(--theme-text))]">Team members</h3>
                </div>
                <div className="divide-y divide-[rgb(var(--theme-border))]/50">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 px-4 py-3"
                    >
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                        style={{
                          backgroundColor: getAvatarColor(member.profile.full_name),
                        }}
                      >
                        {getInitials(member.profile.full_name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[rgb(var(--theme-text))]">
                          {member.profile.full_name}
                        </p>
                        <p className="text-xs text-[rgb(var(--theme-muted))]">
                          {member.profile.email}
                        </p>
                      </div>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${
                          member.role === 'admin'
                            ? 'bg-[rgb(var(--theme-primary))]/10 text-[rgb(var(--theme-primary))]'
                            : 'bg-[rgb(var(--theme-bg))] text-[rgb(var(--theme-muted))]'
                        }`}
                      >
                        {member.role}
                      </span>
                      {isAdmin && member.user_id !== user?.id && (
                        <button
                          onClick={() => id && removeMember(id, member.user_id)}
                          className="rounded-lg p-1 text-[rgb(var(--theme-muted))] transition-colors hover:bg-red-500/10 hover:text-red-500 ml-1"
                          title="Remove member"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="p-5 lg:p-6 max-w-xl"
            >
              <div className="mb-4 rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5">
                <h3 className="mb-4 text-sm font-bold text-[rgb(var(--theme-text))]">
                  Project details
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--theme-muted))]">
                      Name
                    </label>
                    <input
                      value={nameValue}
                      onChange={(e) => setNameValue(e.target.value)}
                      disabled={!isAdmin}
                      className="w-full rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3.5 py-2.5 text-sm text-[rgb(var(--theme-text))] transition focus:border-[rgb(var(--theme-primary))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20 disabled:bg-[rgb(var(--theme-bg))] disabled:text-[rgb(var(--theme-muted))]"
                    />
                  </div>
                  {isAdmin && (
                    <button
                      onClick={handleSaveName}
                      className="rounded-xl bg-[rgb(var(--theme-primary))] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[rgb(var(--theme-primary))]/20 transition-all hover:opacity-90"
                    >
                      Save changes
                    </button>
                  )}
                </div>
              </div>

              {isAdmin && (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
                  <h3 className="mb-1 text-sm font-bold text-red-500">Danger zone</h3>
                  <p className="mb-3 text-xs text-red-400">
                    Once deleted, this project and all its tasks cannot be recovered.
                  </p>
                  <button
                    onClick={handleDeleteProject}
                    className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-red-600 shadow-lg shadow-red-500/20"
                  >
                    <Trash2 size={14} />
                    Delete project
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {newTaskOpen && (
        <TaskModal
          task={null}
          projectId={currentProject.id}
          members={members}
          defaultStatus={'todo' as TaskStatus}
          isAdmin={Boolean(isAdmin)}
          currentUserId={user?.id}
          onClose={() => setNewTaskOpen(false)}
        />
      )}
    </div>
  );
}
