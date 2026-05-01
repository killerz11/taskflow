# Design Document

## Overview

This design document outlines the architectural improvements and code refactoring needed to fix critical issues in the TaskFlow frontend application. The fixes address TypeScript type safety, accessibility, performance optimization, error handling, and code organization following React and Next.js best practices.

### Current Architecture

The application uses:
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **React Hook Form** with Zod validation
- **Zustand** for state management
- **Axios** for API calls with interceptors
- **Tailwind CSS** with custom CSS variables
- **Sonner** for toast notifications
- **Lucide React** for icons

### Key Issues Identified

1. **Type Safety**: Implicit `any` types in error handling and store selectors
2. **Accessibility**: Missing ARIA labels, keyboard navigation issues, focus management
3. **Performance**: Missing memoization, unnecessary re-renders
4. **Error Handling**: Inconsistent error handling patterns, no error boundaries
5. **Code Organization**: Duplicated code, magic strings, missing reusable components
6. **Security**: Potential exposure of sensitive data in console logs

## Architecture

### Component Structure

```
apps/web/src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx          # Login page
│   │   ├── register/page.tsx       # Registration page
│   │   └── layout.tsx              # Auth layout
│   ├── (dashboard)/
│   │   ├── dashboard/page.tsx      # Dashboard page
│   │   ├── tasks/page.tsx          # Tasks page
│   │   ├── admin/page.tsx          # Admin page
│   │   └── layout.tsx              # Dashboard layout
│   ├── layout.tsx                  # Root layout
│   └── globals.css                 # Global styles
├── components/
│   ├── ui/                         # NEW: Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Badge.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── ErrorBoundary.tsx
│   ├── AuthProvider.tsx
│   ├── ProtectedRoute.tsx
│   └── TaskModal.tsx
├── hooks/                          # NEW: Custom hooks
│   ├── useAuth.ts
│   ├── useTasks.ts
│   └── useAdmin.ts
├── lib/
│   ├── api.ts                      # Axios instance
│   ├── service.ts                  # API services
│   ├── constants.ts                # NEW: Constants
│   └── utils.ts                    # NEW: Utility functions
├── store/
│   └── auth.store.ts               # Auth state
└── types/                          # NEW: Local types
    └── index.ts
```

## Components and Interfaces

### 1. Type Safety Improvements

#### Error Type Definitions

```typescript
// apps/web/src/types/index.ts
export interface ApiError {
  response?: {
    data?: {
      message?: string;
      errors?: Record<string, string[]>;
    };
    status?: number;
  };
  message: string;
}

export type AuthStoreSelector<T> = (state: AuthState) => T;
```

#### Type Guards

```typescript
// apps/web/src/lib/utils.ts
export function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  );
}

export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    return error.response?.data?.message ?? error.message ?? 'An error occurred';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unknown error occurred';
}
```

### 2. Accessibility Enhancements

#### Form Input Component

```typescript
// apps/web/src/components/ui/Input.tsx
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  required?: boolean;
}

export function Input({ label, error, required, id, ...props }: InputProps) {
  const inputId = id || `input-${label.toLowerCase().replace(/\s+/g, '-')}`;
  const errorId = `${inputId}-error`;
  
  return (
    <div>
      <label 
        htmlFor={inputId}
        className="block text-xs font-medium mb-1.5"
        style={{ color: "var(--text-secondary)" }}
      >
        {label}
        {required && <span aria-label="required"> *</span>}
      </label>
      <input
        id={inputId}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className="input"
        {...props}
      />
      {error && (
        <p 
          id={errorId}
          role="alert"
          className="text-xs mt-1" 
          style={{ color: "var(--danger)" }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
```

#### Modal Focus Management

```typescript
// apps/web/src/components/TaskModal.tsx
export default function TaskModal({ task, onClose }: TaskModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Store previous focus
    previousFocusRef.current = document.activeElement as HTMLElement;
    
    // Focus first input
    const firstInput = modalRef.current?.querySelector('input');
    firstInput?.focus();
    
    // Trap focus within modal
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
      // Tab trap logic here
    };
    
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      // Restore focus
      previousFocusRef.current?.focus();
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      ref={modalRef}
      // ... rest of modal
    >
      <h2 id="modal-title">{task ? "Edit Task" : "Create Task"}</h2>
      {/* ... */}
    </div>
  );
}
```

### 3. Error Boundary Implementation

```typescript
// apps/web/src/components/ui/ErrorBoundary.tsx
interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; reset: () => void }>;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      const FallbackComponent = this.props.fallback;
      if (FallbackComponent) {
        return <FallbackComponent error={this.state.error} reset={this.reset} />;
      }
      return <DefaultErrorFallback error={this.state.error} reset={this.reset} />;
    }

    return this.props.children;
  }
}
```

### 4. Custom Hooks for Data Fetching

```typescript
// apps/web/src/hooks/useTasks.ts
interface UseTasksOptions {
  search?: string;
  status?: string;
  priority?: string;
}

interface UseTasksReturn {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useTasks(options: UseTasksOptions = {}): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params: Record<string, string> = {};
      if (options.search) params.search = options.search;
      if (options.status && options.status !== "ALL") params.status = options.status;
      if (options.priority && options.priority !== "ALL") params.priority = options.priority;

      const res = await taskService.getAll(params);
      setTasks(res.data.data || []);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      console.error("Failed to fetch tasks:", err);
    } finally {
      setLoading(false);
    }
  }, [options.search, options.status, options.priority]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return { tasks, loading, error, refetch: fetchTasks };
}
```

### 5. Reusable UI Components

#### Button Component

```typescript
// apps/web/src/components/ui/Button.tsx
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger';
  loading?: boolean;
  children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', loading, children, disabled, ...props }, ref) => {
    const variantClasses = {
      primary: 'btn-primary',
      ghost: 'btn-ghost',
      danger: 'btn-danger',
    };

    return (
      <button
        ref={ref}
        className={variantClasses[variant]}
        disabled={disabled || loading}
        aria-busy={loading}
        {...props}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <LoadingSpinner size="sm" />
            Loading...
          </span>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
```

#### Loading Spinner Component

```typescript
// apps/web/src/components/ui/LoadingSpinner.tsx
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-3',
  };

  return (
    <div
      role="status"
      aria-label="Loading"
      className={`${sizeClasses[size]} border-[--accent]/30 border-t-[--accent] rounded-full animate-spin ${className}`}
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}
```

#### Badge Component

```typescript
// apps/web/src/components/ui/Badge.tsx
interface BadgeProps {
  variant: 'todo' | 'in-progress' | 'done' | 'low' | 'medium' | 'high';
  children: React.ReactNode;
}

export function Badge({ variant, children }: BadgeProps) {
  const variantClasses = {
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
```

### 6. Constants Extraction

```typescript
// apps/web/src/lib/constants.ts
export const TASK_STATUS = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE: 'DONE',
} as const;

export const TASK_PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
} as const;

export const USER_ROLE = {
  USER: 'USER',
  ADMIN: 'ADMIN',
} as const;

export const STATUS_LABELS = {
  [TASK_STATUS.TODO]: 'To Do',
  [TASK_STATUS.IN_PROGRESS]: 'In Progress',
  [TASK_STATUS.DONE]: 'Done',
} as const;

export const PRIORITY_LABELS = {
  [TASK_PRIORITY.LOW]: 'Low',
  [TASK_PRIORITY.MEDIUM]: 'Medium',
  [TASK_PRIORITY.HIGH]: 'High',
} as const;

export const API_TIMEOUT = 10000;
export const DEBOUNCE_DELAY = 300;
```

## Data Models

### Type Definitions

```typescript
// apps/web/src/types/index.ts
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;
  updatedAt: string;
}

export interface UserWithTaskCount extends User {
  _count?: {
    tasks: number;
  };
}

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
}
```

## Error Handling

### Centralized Error Handler

```typescript
// apps/web/src/lib/utils.ts
export function handleApiError(error: unknown, defaultMessage = 'An error occurred'): string {
  if (isApiError(error)) {
    const message = error.response?.data?.message;
    const status = error.response?.status;
    
    // Don't log sensitive errors in production
    if (process.env.NODE_ENV === 'development') {
      console.error('API Error:', { message, status, error });
    }
    
    return message || defaultMessage;
  }
  
  if (error instanceof Error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error:', error);
    }
    return error.message;
  }
  
  return defaultMessage;
}
```

### Error Display Component

```typescript
// apps/web/src/components/ui/ErrorMessage.tsx
interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div 
      role="alert"
      className="card p-6 text-center"
    >
      <p className="text-sm mb-4" style={{ color: 'var(--danger)' }}>
        {message}
      </p>
      {onRetry && (
        <Button variant="ghost" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
```

## Testing Strategy

### Unit Testing

- Test custom hooks with `@testing-library/react-hooks`
- Test utility functions with Jest
- Test components with React Testing Library
- Mock API calls with MSW (Mock Service Worker)

### Integration Testing

- Test complete user flows (login, create task, etc.)
- Test error scenarios
- Test accessibility with jest-axe

### E2E Testing

- Test critical paths with Playwright or Cypress
- Test across different browsers
- Test keyboard navigation

### Testing Priorities

1. **Critical**: Auth flows, task CRUD operations
2. **High**: Error handling, form validation
3. **Medium**: UI components, custom hooks
4. **Low**: Styling, animations

## Performance Optimizations

### Memoization Strategy

```typescript
// Example: Memoized task list item
const TaskListItem = React.memo(({ task, onEdit, onDelete }: TaskListItemProps) => {
  const handleEdit = useCallback(() => {
    onEdit(task);
  }, [task, onEdit]);

  const handleDelete = useCallback(() => {
    onDelete(task.id);
  }, [task.id, onDelete]);

  return (
    // ... component JSX
  );
});
```

### Debounced Search

```typescript
// apps/web/src/hooks/useDebounce.ts
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

## Security Considerations

### Environment-Based Logging

```typescript
// apps/web/src/lib/logger.ts
export const logger = {
  error: (message: string, error?: unknown) => {
    if (process.env.NODE_ENV === 'development') {
      console.error(message, error);
    }
    // In production, send to error tracking service
  },
  warn: (message: string, data?: unknown) => {
    if (process.env.NODE_ENV === 'development') {
      console.warn(message, data);
    }
  },
  info: (message: string, data?: unknown) => {
    if (process.env.NODE_ENV === 'development') {
      console.info(message, data);
    }
  },
};
```

### Token Security

- Tokens stored in localStorage (acceptable for demo, but recommend httpOnly cookies for production)
- Clear all sensitive data on logout
- Implement token refresh logic
- Add CSRF protection for state-changing operations

## Migration Strategy

### Phase 1: Foundation
1. Create type definitions and utilities
2. Implement error boundaries
3. Create reusable UI components

### Phase 2: Refactoring
1. Update auth pages with new components
2. Update dashboard pages with new components
3. Implement custom hooks

### Phase 3: Enhancement
1. Add accessibility improvements
2. Add performance optimizations
3. Improve error handling

### Phase 4: Polish
1. Extract constants
2. Add comprehensive error messages
3. Final testing and validation

## Design Decisions and Rationales

### 1. Component Library Approach
**Decision**: Create minimal custom UI components instead of using a full component library
**Rationale**: The app has custom styling with CSS variables; custom components provide better control and smaller bundle size

### 2. Custom Hooks for Data Fetching
**Decision**: Use custom hooks instead of React Query or SWR
**Rationale**: The app has simple data fetching needs; custom hooks provide sufficient functionality without additional dependencies

### 3. Error Boundaries
**Decision**: Implement class-based error boundaries
**Rationale**: React doesn't yet support error boundaries as hooks; class components are the standard approach

### 4. Type Guards
**Decision**: Use type guards for error handling
**Rationale**: Provides type safety when handling unknown errors from API calls

### 5. Accessibility First
**Decision**: Add ARIA labels and semantic HTML throughout
**Rationale**: Ensures the app is usable by everyone, including users with disabilities

### 6. Performance Optimization
**Decision**: Use React.memo and useCallback selectively
**Rationale**: Optimize only where needed to avoid premature optimization while addressing actual performance issues
