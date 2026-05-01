interface SkeletonProps {
  className?: string;
  width?: string;
  height?: string;
}

export function Skeleton({ className = "", width, height }: SkeletonProps): JSX.Element {
  const style: React.CSSProperties = {
    background: "var(--surface-2)",
    ...(width && { width }),
    ...(height && { height }),
  };

  return (
    <div
      className={`animate-pulse rounded-lg ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

export function TaskListSkeleton(): JSX.Element {
  return (
    <div className="space-y-3" aria-label="Loading tasks" role="status">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="card p-5" style={{ minHeight: "120px" }}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <div className="flex items-center gap-2 mt-3">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <Skeleton className="h-8 w-8 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function StatsCardSkeleton(): JSX.Element {
  return (
    <div className="card p-6" style={{ minHeight: "120px" }} role="status" aria-label="Loading statistics">
      <div className="flex items-center justify-between mb-4">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-5 rounded" />
      </div>
      <Skeleton className="h-9 w-16" />
    </div>
  );
}

export function UserTableSkeleton(): JSX.Element {
  return (
    <div className="card overflow-hidden" aria-label="Loading users" role="status">
      <div className="overflow-x-auto">
        <table className="w-full" style={{ minHeight: "400px" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              <th className="text-left p-4 text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                User
              </th>
              <th className="text-left p-4 text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                Email
              </th>
              <th className="text-left p-4 text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                Role
              </th>
              <th className="text-left p-4 text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                Tasks
              </th>
              <th className="text-left p-4 text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                Joined
              </th>
              <th className="text-right p-4 text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i} style={{ borderBottom: "1px solid var(--border)", height: "73px" }}>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-9 h-9 rounded-full flex-shrink-0" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-48" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-6 w-16 rounded-full" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-8" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-2">
                    <Skeleton className="h-8 w-20 rounded-lg" />
                    <Skeleton className="h-8 w-8 rounded-lg" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function DashboardSkeleton(): JSX.Element {
  return (
    <div className="p-8" role="status" aria-label="Loading dashboard">
      <div className="max-w-6xl mx-auto">
        <Skeleton className="h-9 w-64 mb-2" />
        <Skeleton className="h-5 w-48 mb-8" />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
        </div>
      </div>
    </div>
  );
}

export function TasksPageSkeleton(): JSX.Element {
  return (
    <div className="p-8" role="status" aria-label="Loading tasks page">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Skeleton className="h-9 w-32 mb-1" />
            <Skeleton className="h-5 w-40" />
          </div>
          <Skeleton className="h-10 w-32 rounded-lg" />
        </div>

        {/* Filters */}
        <div className="card p-4 mb-6" style={{ minHeight: "72px" }}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </div>

        {/* Task List */}
        <TaskListSkeleton />
      </div>
    </div>
  );
}

export function AdminPageSkeleton(): JSX.Element {
  return (
    <div className="p-8" role="status" aria-label="Loading admin panel">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Skeleton className="h-8 w-8 rounded" />
          <div>
            <Skeleton className="h-9 w-48 mb-1" />
            <Skeleton className="h-5 w-56" />
          </div>
        </div>

        <UserTableSkeleton />
      </div>
    </div>
  );
}

