"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useRef } from "react";
import { CreateTaskSchema, type CreateTaskInput } from "@taskflow/types";
import { taskService } from "@/lib/service";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH";
};

export default function TaskModal({
  task,
  onClose,
}: {
  task?: Task | null;
  onClose: () => void;
}): JSX.Element {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateTaskInput>({
    resolver: zodResolver(CreateTaskSchema),
    defaultValues: task
      ? {
          title: task.title,
          description: task.description || "",
          status: task.status,
          priority: task.priority,
        }
      : {
          status: "TODO",
          priority: "MEDIUM",
        },
  });

  // Focus management and keyboard handling
  useEffect(() => {
    // Store previous focus
    previousFocusRef.current = document.activeElement as HTMLElement;
    
    // Focus first input
    const firstInput = modalRef.current?.querySelector('input');
    firstInput?.focus();
    
    // Handle keyboard events
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      // Focus trap
      if (e.key === 'Tab') {
        const focusableElements = modalRef.current?.querySelectorAll(
          'button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (!focusableElements || focusableElements.length === 0) return;
        
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
        
        if (e.shiftKey) {
          // Shift + Tab
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          // Tab
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      // Restore focus
      previousFocusRef.current?.focus();
    };
  }, [onClose]);

  const onSubmit = async (data: CreateTaskInput): Promise<void> => {
    try {
      if (task) {
        await taskService.update(task.id, data);
        toast.success("Task updated");
      } else {
        await taskService.create(data);
        toast.success("Task created");
      }
      onClose();
    } catch (err: unknown) {
      const msg = getErrorMessage(err);
      toast.error(msg);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)" }}
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="card p-6 w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 id="modal-title" className="text-xl font-semibold">
            {task ? "Edit Task" : "Create Task"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1 rounded-lg hover:bg-[--surface-2] transition-colors"
            style={{ color: "var(--text-secondary)" }}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            {...register("title")}
            label="Title"
            type="text"
            placeholder="Task title"
            error={errors.title?.message}
            required
          />

          <div>
            <label
              htmlFor="description"
              className="block text-xs font-medium mb-1.5"
              style={{ color: "var(--text-secondary)" }}
            >
              Description (optional)
            </label>
            <textarea
              {...register("description")}
              id="description"
              placeholder="Task description"
              rows={4}
              className="input resize-none"
              aria-invalid={!!errors.description}
              aria-describedby={errors.description ? "description-error" : undefined}
            />
            {errors.description && (
              <p 
                id="description-error"
                role="alert"
                className="text-xs mt-1" 
                style={{ color: "var(--danger)" }}
              >
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="status"
                className="block text-xs font-medium mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                Status
              </label>
              <select 
                {...register("status")} 
                id="status"
                className="input"
                aria-invalid={!!errors.status}
                aria-describedby={errors.status ? "status-error" : undefined}
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
              {errors.status && (
                <p 
                  id="status-error"
                  role="alert"
                  className="text-xs mt-1" 
                  style={{ color: "var(--danger)" }}
                >
                  {errors.status.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="priority"
                className="block text-xs font-medium mb-1.5"
                style={{ color: "var(--text-secondary)" }}
              >
                Priority
              </label>
              <select 
                {...register("priority")} 
                id="priority"
                className="input"
                aria-invalid={!!errors.priority}
                aria-describedby={errors.priority ? "priority-error" : undefined}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
              {errors.priority && (
                <p 
                  id="priority-error"
                  role="alert"
                  className="text-xs mt-1" 
                  style={{ color: "var(--danger)" }}
                >
                  {errors.priority.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              onClick={onClose}
              variant="ghost"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={isSubmitting}
              variant="primary"
              className="flex-1"
            >
              {task ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
