"use client";

import { useEffect, useState, memo, useMemo } from "react";
import { useAuthStore } from "@/store/auth.store";
import { taskService } from "@/lib/service";
import { ListTodo, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { getErrorMessage } from "@/lib/utils";
import { logger } from "@/lib/logger";
import { StatsCardSkeleton } from "@/components/ui/Skeleton";

type Stats = {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
};

export default function DashboardPage(): JSX.Element {
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    todo: 0,
    inProgress: 0,
    done: 0,
  });
  const [loading, setLoading] = useState(true);

  const firstName = useMemo(() => {
    return user?.name.split(" ")[0] || "User";
  }, [user?.name]);

  useEffect(() => {
    const fetchStats = async (): Promise<void> => {
      try {
        const [todoRes, inProgressRes, doneRes] = await Promise.all([
          taskService.getAll({ status: "TODO", limit: 1 }),
          taskService.getAll({ status: "IN_PROGRESS", limit: 1 }),
          taskService.getAll({ status: "DONE", limit: 1 }),
        ]);

        const todo = todoRes.data.meta?.total || 0;
        const inProgress = inProgressRes.data.meta?.total || 0;
        const done = doneRes.data.meta?.total || 0;

        setStats({
          total: todo + inProgress + done,
          todo,
          inProgress,
          done,
        });
      } catch (err: unknown) {
        const message = getErrorMessage(err);
        logger.error("Failed to fetch stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-semibold mb-2">
          Welcome back, {firstName}!
        </h1>
        <p className="text-sm mb-8" style={{ color: "var(--text-secondary)" }}>
          Here's an overview of your tasks
        </p>

        {loading ? (
          <div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            role="region"
            aria-label="Loading task statistics"
          >
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
          </div>
        ) : (
          <div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            role="region"
            aria-label="Task statistics"
          >
            <StatCard
              title="Total Tasks"
              value={stats.total}
              icon={<ListTodo size={20} />}
              color="var(--accent)"
            />
            <StatCard
              title="To Do"
              value={stats.todo}
              icon={<AlertCircle size={20} />}
              color="var(--text-secondary)"
            />
            <StatCard
              title="In Progress"
              value={stats.inProgress}
              icon={<Clock size={20} />}
              color="var(--warning)"
            />
            <StatCard
              title="Done"
              value={stats.done}
              icon={<CheckCircle2 size={20} />}
              color="var(--success)"
            />
          </div>
        )}
      </div>
    </div>
  );
}

const StatCard = memo(function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}): JSX.Element {
  return (
    <div 
      className="card p-6"
      role="article"
      aria-label={`${title}: ${value}`}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
          {title}
        </span>
        <div style={{ color }} aria-hidden="true">{icon}</div>
      </div>
      <p className="text-3xl font-semibold">{value}</p>
    </div>
  );
});
