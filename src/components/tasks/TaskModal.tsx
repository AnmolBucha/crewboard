import { useState, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Calendar, Tag, User, Flag, AlertTriangle } from 'lucide-react';
import type { TaskWithMeta, Profile, TaskStatus, TaskPriority } from '../../lib/database.types';
import { useTasks } from '../../contexts/TaskContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  PRIORITY_CONFIG,
  STATUS_CONFIG,
  WORKFLOW_STATUSES,
  normalizeWorkflowStatus,
  getInitials,
  getAvatarColor,
} from '../../lib/utils';
import toast from 'react-hot-toast';

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  status: z.enum(['todo', 'in_progress', 'done']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  due_date: z.string().optional(),
  assigned_to: z.string().optional(),
  tags: z.string().optional(),
});

type FormData = z.infer<typeof schema>;
type WorkflowStatus = FormData['status'];

interface Props {
  task: TaskWithMeta | null;
  projectId: string;
  members: { user_id: string; profile: Profile }[];
  onClose: () => void;
  defaultStatus?: TaskStatus;
  isAdmin: boolean;
  currentUserId?: string;
}

export default function TaskModal({
  task,
  projectId,
  members,
  onClose,
  defaultStatus,
  isAdmin,
  currentUserId,
}: Props) {
  const { createTask, updateTask, deleteTask } = useTasks();
  const { theme } = useTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const isEdit = !!task;
  const canEditDetails = isAdmin;
  const canUpdateStatus = isAdmin || task?.assigned_to === currentUserId;
  const canDelete = isAdmin;
  const statusOnlyMode = isEdit && !canEditDetails && canUpdateStatus;
  const toWorkflowStatus = (status: TaskStatus): WorkflowStatus =>
    normalizeWorkflowStatus(status) as WorkflowStatus;
  const isDark = theme !== 'aurora-light';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: toWorkflowStatus(task?.status ?? defaultStatus ?? 'todo'),
      priority: task?.priority ?? 'medium',
      due_date: task?.due_date ?? '',
      assigned_to: task?.assigned_to ?? '',
      tags: task?.tags?.join(', ') ?? '',
    },
  });

  useEffect(() => {
    reset({
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: toWorkflowStatus(task?.status ?? defaultStatus ?? 'todo'),
      priority: task?.priority ?? 'medium',
      due_date: task?.due_date ?? '',
      assigned_to: task?.assigned_to ?? '',
      tags: task?.tags?.join(', ') ?? '',
    });
  }, [task, reset, defaultStatus]);

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    if (!isAdmin && !canUpdateStatus) {
      toast.error('You can only update tasks assigned to you');
      return;
    }

    setIsSubmitting(true);
    const tags = data.tags
      ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    const payload = isAdmin
      ? {
          title: data.title,
          description: data.description || '',
          status: data.status as TaskStatus,
          priority: data.priority as TaskPriority,
          due_date: data.due_date || null,
          assigned_to: data.assigned_to || null,
          tags,
          project_id: projectId,
        }
      : {
          status: data.status as TaskStatus,
          project_id: projectId,
        };

    if (isEdit && task) {
      await updateTask(task.id, payload);
      toast.success('Task updated');
    } else if (isAdmin) {
      const created = await createTask(payload);
      if (created) toast.success('Task created');
    } else {
      toast.error('Only admins can create tasks');
    }
    setIsSubmitting(false);
    onClose();
  };

  const handleDelete = async () => {
    if (!task) return;
    if (!canDelete) {
      toast.error('Only admins can delete tasks');
      return;
    }
    await deleteTask(task.id);
    toast.success('Task deleted');
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          transition={{ duration: 0.18 }}
          className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border shadow-xl ${
            isDark
              ? 'border-white/10 bg-[rgb(var(--theme-card))]'
              : 'border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))]'
          }`}
        >
          <div
            className={`flex items-center justify-between border-b p-5 pb-4 ${
              isDark ? 'border-white/10' : 'border-[rgb(var(--theme-border))]'
            }`}
          >
            <h2 className="text-base font-bold text-[rgb(var(--theme-text))]">
              {isEdit ? 'Edit Task' : 'New Task'}
            </h2>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-[rgb(var(--theme-muted))] transition-colors hover:bg-[rgb(var(--theme-bg))] hover:text-[rgb(var(--theme-text))]"
            >
              <X size={16} />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-5">
            <div>
              <input
                {...register('title')}
                type="text"
                placeholder="Task title..."
                disabled={!canEditDetails}
                className="w-full border-0 bg-transparent p-0 text-sm font-bold text-[rgb(var(--theme-text))] placeholder-[rgb(var(--theme-muted))] outline-none focus:ring-0 disabled:text-[rgb(var(--theme-muted))]"
                autoFocus={!isEdit}
              />
              {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>}
            </div>

            <div>
              <textarea
                {...register('description')}
                placeholder="Add a description..."
                rows={3}
                disabled={!canEditDetails}
                className={`w-full resize-none rounded-xl border p-3 text-sm text-[rgb(var(--theme-text))] placeholder-[rgb(var(--theme-muted))] outline-none transition focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20 ${
                  isDark
                    ? 'border-white/10 bg-[rgb(var(--theme-bg))]'
                    : 'border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-bg))]'
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[rgb(var(--theme-muted))]">
                  <Flag size={11} />
                  Status
                </label>
                <select
                  {...register('status')}
                  disabled={!canUpdateStatus}
                  className="w-full rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-2.5 py-2 text-sm text-[rgb(var(--theme-text))] transition focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20 disabled:bg-[rgb(var(--theme-bg))] disabled:text-[rgb(var(--theme-muted))]"
                >
                  {WORKFLOW_STATUSES.map((s) => (
                    <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[rgb(var(--theme-muted))]">
                  <AlertTriangle size={11} />
                  Priority
                </label>
                <select
                  {...register('priority')}
                  disabled={!canEditDetails}
                  className="w-full rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-2.5 py-2 text-sm text-[rgb(var(--theme-text))] transition focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20 disabled:bg-[rgb(var(--theme-bg))] disabled:text-[rgb(var(--theme-muted))]"
                >
                  {(['low', 'medium', 'high', 'urgent'] as TaskPriority[]).map((p) => (
                    <option key={p} value={p}>{PRIORITY_CONFIG[p].label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[rgb(var(--theme-muted))]">
                  <Calendar size={11} />
                  Due date
                </label>
                <input
                  {...register('due_date')}
                  type="date"
                  disabled={!canEditDetails}
                  className="w-full rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-2.5 py-2 text-sm text-[rgb(var(--theme-text))] transition focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20 disabled:bg-[rgb(var(--theme-bg))] disabled:text-[rgb(var(--theme-muted))]"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[rgb(var(--theme-muted))]">
                  <User size={11} />
                  Assignee
                </label>
                <select
                  {...register('assigned_to')}
                  disabled={!canEditDetails}
                  className="w-full rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-2.5 py-2 text-sm text-[rgb(var(--theme-text))] transition focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20 disabled:bg-[rgb(var(--theme-bg))] disabled:text-[rgb(var(--theme-muted))]"
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.user_id} value={m.user_id}>
                      {m.profile.full_name || m.profile.email}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[rgb(var(--theme-muted))]">
                <Tag size={11} />
                Tags
              </label>
              <input
                {...register('tags')}
                type="text"
                placeholder="design, frontend, bug (comma-separated)"
                disabled={!canEditDetails}
                className="w-full rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3 py-2 text-sm text-[rgb(var(--theme-text))] transition placeholder-[rgb(var(--theme-muted))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20 disabled:bg-[rgb(var(--theme-bg))] disabled:text-[rgb(var(--theme-muted))]"
              />
            </div>

            {task?.assignee && (
              <div className="flex items-center gap-2 pt-1">
                <div
                  className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: getAvatarColor(task.assignee.full_name) }}
                >
                  {getInitials(task.assignee.full_name)}
                </div>
                <span className="text-xs text-[rgb(var(--theme-muted))]">
                  Assigned to{' '}
                  <span className="font-bold text-[rgb(var(--theme-text))]">
                    {task.assignee.full_name}
                  </span>
                </span>
              </div>
            )}

            <AnimatePresence>
              {showDeleteConfirm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="rounded-xl border border-red-500/20 bg-red-500/5 p-3"
                >
                  <p className="mb-3 text-sm text-red-500">
                    Are you sure you want to delete this task? This cannot be undone.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="flex-1 rounded-xl bg-red-500 py-1.5 text-xs font-bold text-white transition-colors hover:bg-red-600"
                    >
                      Delete task
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      className="flex-1 rounded-xl border border-red-500/20 py-1.5 text-xs font-bold text-red-500 transition-colors hover:bg-red-500/5"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div
              className={`flex items-center gap-2 border-t pt-3 ${
                isDark ? 'border-white/10' : 'border-[rgb(var(--theme-border))]'
              }`}
            >
              {isEdit && canDelete && (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="rounded-lg p-2 text-[rgb(var(--theme-muted))] transition-colors hover:bg-red-500/10 hover:text-red-500"
                  title="Delete task"
                >
                  <Trash2 size={15} />
                </button>
              )}
              <div className="flex-1" />
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[rgb(var(--theme-border))] px-3.5 py-2 text-sm font-semibold text-[rgb(var(--theme-muted))] transition-colors hover:bg-[rgb(var(--theme-bg))]"
              >
                Cancel
              </button>
              {statusOnlyMode && (
                <p className="mr-auto text-xs text-[rgb(var(--theme-muted))]">
                  Members can update assigned task status only.
                </p>
              )}
              <button
                type="submit"
                disabled={
                  isSubmitting || (isEdit && !isDirty) || (!isAdmin && !canUpdateStatus)
                }
                className="flex items-center gap-2 rounded-xl bg-[rgb(var(--theme-primary))] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[rgb(var(--theme-primary))]/20 transition-all hover:opacity-90 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : isEdit ? (
                  'Save changes'
                ) : (
                  'Create task'
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
