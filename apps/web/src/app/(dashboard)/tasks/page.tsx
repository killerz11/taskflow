"use client";

import { useState, useCallback, useMemo, memo } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { taskService } from "@/lib/service";
import TaskModal from "@/components/TaskModal";
import { getErrorMessage } from "@/lib/utils";
import { logger } from "@/lib/logger";
import { useTasks } from "@/hooks/useTasks";
import { useDebounce } from "@/hooks/useDebounce";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { TaskListSkeleton } from "@/components/ui/Skeleton";
import { DEBOUNCE_DELAY, STATUS_LABELS, PRIORITY_LABELS } from "@/lib/constants";
import type { Task } from "@/types";

export default function TasksPage(): JSX.Element {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const debouncedSearch = useDebounce(search, DEBOUNCE_DELAY);
  
  const { tasks, loading, error, refetch } = useTasks({
    search: debouncedSearch,
    status: statusFilter !== "ALL" ? statusFilter : undefined,
    priority: priorityFilter !== "ALL" ? priorityFilter : undefined,
  });

  const handleDelete = useCallback(async (id: string): Promise<void> => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      await taskService.delete(id);
      toast.success("Task deleted");
      refetch();
    } catch (err: unknown) {
      const message = getErrorMessage(err);
      toast.error(message);
      logger.error("Failed to delete task:", err);
    }
  }, [refetch]);

  const handleEdit = useCallback((task: Task): void => {
    setEditingTask(task);
    setIsModalOpen(true);
  }, []);

  const handleModalClose = useCallback((): void => {
    setIsModalOpen(false);
    setEditingTask(null);
    refetch();
  }, [refetch]);

  const hasFilters = useMemo(() => {
    return debouncedSearch || statusFilter !== "ALL" || priorityFilter !== "ALL";
  }, [debouncedSearch, statusFilter, priorityFilter]);

  const emptyMessage = useMemo(() => {
    if (hasFilters) {
      return "No tasks match your filters. Try adjusting your search criteria.";
    }
    return "No tasks found. Create your first task!";
  }, [hasFilters]);

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-semibold mb-1">Tasks</h1>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Manage your tasks
            </p>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2"
          >
            <Plus size={16} />
            New Task
          </Button>
        </div>

        {/* Filters */}
        <div className="card p-4 mb-6">
          <div 
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
            role="search"
            aria-label="Task filters"
          >
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: "var(--text-dim)" }}
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pl-9"
                aria-label="Search tasks"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input"
              aria-label="Filter by status"
            >
              <option value="ALL">All Status</option>
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="DONE">Done</option>
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="input"
              aria-label="Filter by priority"
            >
              <option value="ALL">All Priority</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
        </div>

        {/* Tasks List */}
        {loading ? (
          <TaskListSkeleton />
        ) : error ? (
          <div className="card p-12 text-center">
            <p style={{ color: "var(--danger)" }}>{error}</p>
            <Button variant="ghost" onClick={refetch} className="mt-4">
              Try Again
            </Button>
          </div>
        ) : tasks.length === 0 ? (
          <div className="card p-12 text-center">
            <p style={{ color: "var(--text-secondary)" }}>
              {emptyMessage}
            </p>
          </div>
        ) : (
          <div 
            className="space-y-3"
            role="list"
            aria-label="Task list"
          >
            {tasks.map((task) => (
              <TaskListItem
                key={task.id}
                task={task}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Task Modal */}
      {isModalOpen && (
        <TaskModal
          task={editingTask}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}

const TaskListItem = memo(function TaskListItem({
  task,
  onEdit,
  onDelete,
}: {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}): JSX.Element {
  const handleEdit = useCallback(() => {
    onEdit(task);
  }, [task, onEdit]);

  const handleDelete = useCallback(() => {
    onDelete(task.id);
  }, [task.id, onDelete]);

  const formattedDate = useMemo(() => {
    return new Date(task.createdAt).toLocaleDateString();
  }, [task.createdAt]);

  const statusVariant = useMemo(() => {
    return task.status.toLowerCase().replace('_', '-') as 'todo' | 'in-progress' | 'done';
  }, [task.status]);

  const priorityVariant = useMemo(() => {
    return task.priority.toLowerCase() as 'low' | 'medium' | 'high';
  }, [task.priority]);

  return (
    <div 
      className="card p-5 hover:border-[--border-bright] transition-colors"
      role="listitem"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium mb-1">{task.title}</h3>
          {task.description && (
            <p
              className="text-sm mb-3 line-clamp-2"
              style={{ color: "var(--text-secondary)" }}
            >
              {task.description}
            </p>
          )}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant={statusVariant}>
              {STATUS_LABELS[task.status]}
            </Badge>
            <Badge variant={priorityVariant}>
              {PRIORITY_LABELS[task.priority]}
            </Badge>
            <span
              className="text-xs"
              style={{ color: "var(--text-dim)" }}
            >
              {formattedDate}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleEdit}
            className="p-2 rounded-lg hover:bg-[--surface-2] transition-colors"
            style={{ color: "var(--text-secondary)" }}
            aria-label={`Edit task: ${task.title}`}
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 rounded-lg hover:bg-[--danger]/10 transition-colors"
            style={{ color: "var(--danger)" }}
            aria-label={`Delete task: ${task.title}`}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
});
