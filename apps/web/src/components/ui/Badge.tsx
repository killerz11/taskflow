import { TASK_STATUS, TASK_PRIORITY } from '../../lib/constants';

type BadgeVariant = 
  | 'todo' 
  | 'in-progress' 
  | 'done' 
  | 'low' 
  | 'medium' 
  | 'high';

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
}

export function Badge({ variant, children }: BadgeProps) {
  const variantClasses: Record<BadgeVariant, string> = {
    'todo': 'badge-todo',
    'in-progress': 'badge-in-progress',
    'done': 'badge-done',
    'low': 'badge-low',
    'medium': 'badge-medium',
    'high': 'badge-high',
  };

  return (
    <span className={variantClasses[variant]}>
      {children}
    </span>
  );
}

// Helper function to get badge variant from status
export function getStatusBadgeVariant(status: string): BadgeVariant {
  switch (status) {
    case TASK_STATUS.TODO:
      return 'todo';
    case TASK_STATUS.IN_PROGRESS:
      return 'in-progress';
    case TASK_STATUS.DONE:
      return 'done';
    default:
      return 'todo';
  }
}

// Helper function to get badge variant from priority
export function getPriorityBadgeVariant(priority: string): BadgeVariant {
  switch (priority) {
    case TASK_PRIORITY.LOW:
      return 'low';
    case TASK_PRIORITY.MEDIUM:
      return 'medium';
    case TASK_PRIORITY.HIGH:
      return 'high';
    default:
      return 'low';
  }
}
