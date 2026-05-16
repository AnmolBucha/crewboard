import { useState, useMemo } from 'react';
import { DragDropContext, Droppable, DropResult } from 'react-beautiful-dnd';
import { Plus, Circle } from 'lucide-react';
import type { TaskWithMeta, TaskStatus, Profile, ProjectMember } from '../../lib/database.types';
import { useTasks } from '../../contexts/TaskContext';
import { STATUS_CONFIG, WORKFLOW_STATUSES, normalizeWorkflowStatus } from '../../lib/utils';
import { TaskCard } from './TaskCard';
import TaskModal from './TaskModal';

interface Props {
  projectId: string;
  members: (ProjectMember & { profile: Profile })[];
  tasks?: TaskWithMeta[];
  currentUserId?: string;
  isAdmin: boolean;
}

export default function KanbanBoard({ projectId, members, tasks: visibleTasks, currentUserId, isAdmin }: Props) {
  const { tasks, moveTask } = useTasks();
  const [selectedTask, setSelectedTask] = useState<TaskWithMeta | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>('todo');

  const columns = useMemo(() => {
    const boardTasks = visibleTasks ?? tasks;
    return WORKFLOW_STATUSES.reduce((acc, status) => {
      acc[status] = boardTasks
        .filter((t) => normalizeWorkflowStatus(t.status) === status)
        .sort((a, b) => a.position - b.position);
      return acc;
    }, {} as Record<TaskStatus, TaskWithMeta[]>);
  }, [tasks, visibleTasks]);

  const handleDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const task = (visibleTasks ?? tasks).find((candidate) => candidate.id === draggableId);
    if (!task || (!isAdmin && task.assigned_to !== currentUserId)) return;

    const newStatus = destination.droppableId as TaskStatus;
    moveTask(draggableId, newStatus, destination.index);
  };

  const openNewTask = (status: TaskStatus) => {
    setSelectedTask(null);
    setDefaultStatus(status);
    setModalOpen(true);
  };

  const openEditTask = (task: TaskWithMeta) => {
    if (!isAdmin && task.assigned_to !== currentUserId) return;
    setSelectedTask(task);
    setModalOpen(true);
  };

  return (
    <>
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4 min-h-0">
          {WORKFLOW_STATUSES.map((status) => {
            const config = STATUS_CONFIG[status];
            const colTasks = columns[status] ?? [];
            return (
              <div key={status} className="flex shrink-0 w-72 flex-col">
                <div className="mb-2 flex items-center justify-between rounded-t-xl bg-[rgb(var(--theme-card))] border border-[rgb(var(--theme-border))] px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-5 w-5 items-center justify-center text-xs ${
                        status === 'todo'
                          ? 'text-slate-400'
                          : status === 'in_progress'
                            ? 'text-[rgb(var(--theme-primary))]'
                            : 'text-emerald-500'
                      }`}
                    >
                      <Circle
                        size={12}
                        fill={
                          status === 'in_progress'
                            ? 'rgb(var(--theme-primary))'
                            : status === 'done'
                              ? '#10B981'
                              : 'none'
                        }
                      />
                    </span>
                    <span className="text-xs font-bold text-[rgb(var(--theme-text))]">
                      {config.label}
                    </span>
                    <span className="rounded-lg bg-[rgb(var(--theme-bg))] px-1.5 py-0.5 text-[11px] font-bold text-[rgb(var(--theme-muted))]">
                      {colTasks.length}
                    </span>
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => openNewTask(status)}
                      className="rounded-lg p-1 text-[rgb(var(--theme-muted))] transition-colors hover:bg-[rgb(var(--theme-bg))] hover:text-[rgb(var(--theme-primary))]"
                    >
                      <Plus size={14} />
                    </button>
                  )}
                </div>

                <Droppable droppableId={status}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 min-h-32 rounded-b-xl space-y-2 p-2 border border-t-0 border-[rgb(var(--theme-border))] transition-colors ${
                        snapshot.isDraggingOver
                          ? 'bg-[rgb(var(--theme-primary))]/5'
                          : 'bg-[rgb(var(--theme-bg))]'
                      }`}
                    >
                      {colTasks.map((task, index) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          index={index}
                          onClick={openEditTask}
                          isDragDisabled={!isAdmin && task.assigned_to !== currentUserId}
                        />
                      ))}
                      {provided.placeholder}
                      {colTasks.length === 0 && !snapshot.isDraggingOver && (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                          <p className="text-xs text-[rgb(var(--theme-muted))]">
                            {status === 'todo'
                              ? 'No tasks to do'
                              : status === 'in_progress'
                                ? 'No tasks in progress'
                                : 'No completed tasks'}
                          </p>
                          <p className="mt-1 text-[11px] text-[rgb(var(--theme-muted))]/50">
                            {isAdmin ? 'Click + to add one' : 'Waiting for tasks'}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {modalOpen && (
        <TaskModal
          task={selectedTask}
          projectId={projectId}
          members={members}
          defaultStatus={defaultStatus}
          isAdmin={isAdmin}
          currentUserId={currentUserId}
          onClose={() => {
            setModalOpen(false);
            setSelectedTask(null);
          }}
        />
      )}
    </>
  );
}
