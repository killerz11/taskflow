import { useState, useEffect, useCallback } from 'react';
import { taskService } from '@/lib/service';
import { getErrorMessage } from '@/lib/utils';
import { logger } from '@/lib/logger';
import type { Task } from '@/types';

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

/**
 * Custom hook for fetching and managing tasks with filtering
 * @param options - Filter options for tasks (search, status, priority)
 * @returns Object containing tasks, loading state, error, and refetch function
 */
export function useTasks(options: UseTasksOptions = {}): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Build query parameters
      const params: Record<string, string> = {};
      if (options.search) {
        params.search = options.search;
      }
      if (options.status && options.status !== 'ALL') {
        params.status = options.status;
      }
      if (options.priority && options.priority !== 'ALL') {
        params.priority = options.priority;
      }

      const res = await taskService.getAll(params);
      setTasks(res.data.data || []);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      logger.error('Failed to fetch tasks:', err);
    } finally {
      setLoading(false);
    }
  }, [options.search, options.status, options.priority]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return { 
    tasks, 
    loading, 
    error, 
    refetch: fetchTasks 
  };
}
