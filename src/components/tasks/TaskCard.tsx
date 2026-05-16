import { memo } from 'react';
import { Draggable } from 'react-beautiful-dnd';
import { Calendar, MessageSquare, Flag } from 'lucide-react';
import type { TaskWithMeta } from '../../lib/database.types';
import {
  PRIORITY_CONFIG,
  formatDate,
  isOverdue,
  getInitials,
  getAvatarColor,
} from '../../lib/utils';

interface Props {
  task: TaskWithMeta;
  index: number;
  onClick: (task: TaskWithMeta) => void;
  isDragDisabled?: boolean;
}

function TaskCardInner({ task, index, onClick, isDragDisabled = false }: Props) {
  const priority = PRIORITY_CONFIG[task.priority];
  const overdue = isOverdue(task.due_date);

  return (
    <Draggable draggableId={task.id} index={index} isDragDisabled={isDragDisabled}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick(task)}
          className={`group relative overflow-hidden rounded-xl border p-3.5 shadow-sm transition-all duration-200 ${
            snapshot.isDragging
              ? 'rotate-1 shadow-xl border-[rgb(var(--theme-primary))]/30 bg-[rgb(var(--theme-card))]'
              : overdue
                ? 'border-red-500/20 bg-red-500/[0.03] hover:border-red-500/30 hover:shadow-md'
                : 'border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] hover:-translate-y-0.5 hover:border-[rgb(var(--theme-primary))]/20 hover:shadow-md'
          } ${isDragDisabled ? 'cursor-default opacity-80' : 'cursor-pointer'}`}
        >
          <span
            className={`absolute inset-y-2.5 left-0 w-0.5 rounded-r-full ${priority.dot}`}
          />

          <div className="relative mb-2.5 flex flex-wrap items-center gap-1.5 pl-1">
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold ${priority.color} ${priority.bg}`}
            >
              <Flag size={10} />
              {priority.label}
            </span>
            {task.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded-lg bg-[rgb(var(--theme-bg))] px-2 py-0.5 text-[11px] font-medium text-[rgb(var(--theme-muted))]"
              >
                {tag}
              </span>
            ))}
          </div>

          <p className="relative mb-2.5 line-clamp-2 pl-1 text-sm font-bold leading-snug text-[rgb(var(--theme-text))]">
            {task.title}
          </p>

          {task.description && (
            <p className="relative mb-3 line-clamp-2 pl-1 text-xs leading-relaxed text-[rgb(var(--theme-muted))]">
              {task.description}
            </p>
          )}

          <div className="relative flex items-center justify-between gap-2 border-t border-[rgb(var(--theme-border))]/50 pt-2.5">
            <div className="flex items-center gap-2">
              {task.due_date && (
                <span
                  className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold ${
                    overdue
                      ? 'bg-red-500/10 text-red-500'
                      : 'bg-[rgb(var(--theme-bg))] text-[rgb(var(--theme-muted))]'
                  }`}
                >
                  <Calendar size={10} />
                  {formatDate(task.due_date)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {task.description && (
                <span className="rounded-lg bg-[rgb(var(--theme-bg))] p-1 text-[rgb(var(--theme-muted))]">
                  <MessageSquare size={11} />
                </span>
              )}
              {task.assignee && (
                <div
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white ring-2 ring-[rgb(var(--theme-card))]"
                  style={{ backgroundColor: getAvatarColor(task.assignee.full_name) }}
                  title={task.assignee.full_name}
                >
                  {getInitials(task.assignee.full_name)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}

export const TaskCard = memo(TaskCardInner);
