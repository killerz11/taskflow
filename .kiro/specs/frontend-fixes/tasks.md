# Implementation Plan

- [x] 1. Create foundational types and utilities
  - [x] 1.1 Create type definitions file with User, Task, ApiError, and other shared types
    - Create `apps/web/src/types/index.ts` with all type definitions
    - Export User, Task, UserWithTaskCount, TaskStats, ApiError types
    - _Requirements: 1.1, 1.2, 1.3_
  
  - [x] 1.2 Create utility functions for error handling and type guards
    - Create `apps/web/src/lib/utils.ts` with isApiError, getErrorMessage, handleApiError functions
    - Implement proper type guards for error checking
    - _Requirements: 1.3, 3.1, 3.3_
  
  - [x] 1.3 Create constants file to extract magic strings and values
    - Create `apps/web/src/lib/constants.ts` with TASK_STATUS, TASK_PRIORITY, USER_ROLE, labels, and timing constants
    - Replace all hardcoded strings throughout the app with constants
    - _Requirements: 10.3, 10.4_
  
  - [x] 1.4 Create logger utility for environment-based logging
    - Create `apps/web/src/lib/logger.ts` with error, warn, info methods
    - Implement environment checks to prevent sensitive logging in production
    - _Requirements: 6.1, 3.3_

- [x] 2. Create reusable UI components
  - [x] 2.1 Create Button component with variants and loading states
    - Create `apps/web/src/components/ui/Button.tsx` with primary, ghost, danger variants
    - Add loading prop with spinner integration
    - Add proper TypeScript types and forwardRef
    - _Requirements: 7.1, 4.1, 5.2_
  
  - [x] 2.2 Create Input component with accessibility features
    - Create `apps/web/src/components/ui/Input.tsx` with label, error, and ARIA attributes
    - Implement proper id generation and aria-describedby for errors
    - Add required indicator with aria-label
    - _Requirements: 2.1, 8.2, 8.4_
  
  - [x] 2.3 Create LoadingSpinner component with size variants
    - Create `apps/web/src/components/ui/LoadingSpinner.tsx` with sm, md, lg sizes
    - Add role="status" and sr-only text for screen readers
    - _Requirements: 7.3, 2.2, 5.4_
  
  - [x] 2.4 Create Badge component for status and priority display
    - Create `apps/web/src/components/ui/Badge.tsx` with all badge variants
    - Use constants for variant mapping
    - _Requirements: 7.1, 4.1_
  
  - [x] 2.5 Create ErrorMessage component for consistent error display
    - Create `apps/web/src/components/ui/ErrorMessage.tsx` with message and retry functionality
    - Add role="alert" for accessibility
    - _Requirements: 3.1, 2.2, 7.2_

- [x] 3. Implement error boundary
  - [x] 3.1 Create ErrorBoundary class component
    - Create `apps/web/src/components/ui/ErrorBoundary.tsx` with error catching logic
    - Implement getDerivedStateFromError and componentDidCatch
    - Add reset functionality
    - _Requirements: 3.2, 3.3_
  
  - [x] 3.2 Create default error fallback component
    - Create DefaultErrorFallback component in ErrorBoundary file
    - Display user-friendly error message with retry button
    - _Requirements: 3.1, 3.2_
  
  - [x] 3.3 Wrap application with ErrorBoundary in root layout
    - Update `apps/web/src/app/layout.tsx` to wrap children with ErrorBoundary
    - _Requirements: 3.2_

- [x] 4. Create custom hooks for data fetching
  - [x] 4.1 Create useTasks hook for task data fetching
    - Create `apps/web/src/hooks/useTasks.ts` with loading, error, and refetch logic
    - Implement proper error handling with type guards
    - Use useCallback for fetchTasks to prevent unnecessary re-renders
    - _Requirements: 4.4, 9.1, 9.2, 5.2_
  
  - [x] 4.2 Create useDebounce hook for search optimization
    - Create `apps/web/src/hooks/useDebounce.ts` for debouncing search input
    - Use constants for debounce delay
    - _Requirements: 5.3, 9.3_
  
  - [x] 4.3 Create useAuth hook to encapsulate auth store logic
    - Create `apps/web/src/hooks/useAuth.ts` to wrap useAuthStore with proper types
    - Export typed selectors for user, isLoading, logout, etc.
    - _Requirements: 4.2, 1.4_

- [x] 5. Fix TypeScript type safety issues
  - [x] 5.1 Fix implicit any types in auth store
    - Update `apps/web/src/store/auth.store.ts` to remove implicit any from selectors
    - Add proper type annotations for all store methods
    - _Requirements: 1.1, 1.4_
  
  - [x] 5.2 Fix error handling types in all page components
    - Update all catch blocks in login, register, dashboard, tasks, and admin pages
    - Replace type assertions with proper type guards
    - Use getErrorMessage utility for consistent error handling
    - _Requirements: 1.3, 3.1_
  
  - [x] 5.3 Add explicit return types to all functions
    - Add return type annotations to all component functions and utilities
    - _Requirements: 1.2_

- [x] 6. Refactor auth pages with new components
  - [x] 6.1 Refactor login page to use new UI components
    - Update `apps/web/src/app/(auth)/login/page.tsx` to use Button and Input components
    - Replace error handling with getErrorMessage utility
    - Add proper ARIA labels and semantic HTML
    - _Requirements: 2.1, 4.1, 7.2, 8.1_
  
  - [x] 6.2 Refactor register page to use new UI components
    - Update `apps/web/src/app/(auth)/register/page.tsx` to use Button and Input components
    - Replace error handling with getErrorMessage utility
    - Add proper ARIA labels and semantic HTML
    - _Requirements: 2.1, 4.1, 7.2, 8.1_

- [x] 7. Refactor dashboard pages with new components
  - [x] 7.1 Refactor dashboard page to use custom hooks and new components
    - Update `apps/web/src/app/(dashboard)/dashboard/page.tsx` to use LoadingSpinner
    - Replace error handling with proper type guards
    - Add proper ARIA labels for stats cards
    - Memoize StatCard component
    - _Requirements: 2.2, 3.1, 5.1, 7.3_
  
  - [x] 7.2 Refactor tasks page to use useTasks hook and new components
    - Update `apps/web/src/app/(dashboard)/tasks/page.tsx` to use useTasks hook
    - Replace StatusBadge and PriorityBadge with Badge component
    - Use Button and LoadingSpinner components
    - Add useDebounce for search input
    - Add proper ARIA labels for filters and task list
    - _Requirements: 4.1, 4.4, 2.2, 5.2, 7.1, 9.1_
  
  - [x] 7.3 Refactor admin page to use custom hooks and new components
    - Update `apps/web/src/app/(dashboard)/admin/page.tsx` to use LoadingSpinner and Button
    - Replace error handling with proper type guards
    - Add proper ARIA labels for table and actions
    - Add keyboard navigation support for table rows
    - _Requirements: 2.2, 2.3, 3.1, 7.1_

- [x] 8. Improve TaskModal component
  - [x] 8.1 Add accessibility features to TaskModal
    - Update `apps/web/src/components/TaskModal.tsx` with role="dialog", aria-modal, aria-labelledby
    - Implement focus trap and focus restoration
    - Add Escape key handler
    - _Requirements: 2.4, 2.3_
  
  - [x] 8.2 Refactor TaskModal to use new UI components
    - Replace form inputs with Input component
    - Replace buttons with Button component
    - Use getErrorMessage for error handling
    - _Requirements: 4.1, 7.2_

- [x] 9. Improve dashboard layout
  - [x] 9.1 Add accessibility features to dashboard layout
    - Update `apps/web/src/app/(dashboard)/layout.tsx` with proper ARIA labels for navigation
    - Add aria-current for active nav links
    - Improve keyboard navigation
    - _Requirements: 2.2, 2.3, 2.5_
  
  - [x] 9.2 Optimize dashboard layout with memoization
    - Memoize NavLink component
    - Use useCallback for handleLogout
    - _Requirements: 5.1, 5.2_

- [x] 10. Improve ProtectedRoute component
  - [x] 10.1 Add proper loading state to ProtectedRoute
    - Update `apps/web/src/components/ProtectedRoute.tsx` to use LoadingSpinner component
    - Add proper ARIA labels for loading state
    - _Requirements: 3.4, 7.3_
  
  - [x] 10.2 Fix TypeScript types in ProtectedRoute
    - Remove implicit any types from useAuthStore selector
    - Add proper type annotations
    - _Requirements: 1.1, 1.4_

- [x] 11. Update service layer for consistent error handling
  - [x] 11.1 Add error interceptor improvements to API client
    - Update `apps/web/src/lib/api.ts` to use logger utility
    - Improve error handling in refresh token logic
    - Add proper TypeScript types for interceptors
    - _Requirements: 4.3, 6.1, 6.4_

- [x] 12. Add performance optimizations
  - [x] 12.1 Memoize expensive components and callbacks
    - Add React.memo to TaskListItem, StatCard, and other list items
    - Add useCallback to event handlers passed to children
    - Add useMemo for computed values
    - _Requirements: 5.1, 5.2, 5.3_
  
  - [x] 12.2 Implement proper loading states to prevent layout shifts
    - Ensure all async operations show loading states
    - Use skeleton loaders where appropriate
    - _Requirements: 5.4, 9.1_

- [x] 13. Security improvements
  - [x] 13.1 Replace console.log with logger utility throughout the app
    - Update all console.log, console.error calls to use logger
    - Ensure no sensitive data is logged in production
    - _Requirements: 6.1, 3.3_
  
  - [x] 13.2 Verify autocomplete attributes on auth forms
    - Ensure login and register forms have proper autocomplete attributes
    - _Requirements: 6.2_
  
  - [x] 13.3 Ensure sensitive data is cleared on logout
    - Verify tokenStore.clear() removes all sensitive data
    - Clear any cached user data from memory
    - _Requirements: 6.4_

- [x] 14. Final validation and testing
  - [x] 14.1 Run TypeScript compiler and fix any remaining type errors
    - Run `pnpm build` in apps/web to check for type errors
    - Fix any remaining implicit any or type errors
    - _Requirements: 1.1, 1.2_
  
  - [x] 14.2 Verify accessibility with keyboard navigation
    - Test all pages with keyboard only (Tab, Enter, Escape)
    - Verify focus indicators are visible
    - Verify screen reader announcements
    - _Requirements: 2.3, 2.4, 2.5_
  
  - [x] 14.3 Test error scenarios
    - Test network errors, validation errors, auth errors
    - Verify error messages are user-friendly
    - Verify error boundaries catch React errors
    - _Requirements: 3.1, 3.2, 3.3_
