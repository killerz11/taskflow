import { useAuthStore } from '@/store/auth.store';
import type { User } from '@/types';

/**
 * Custom hook to access auth store with proper typing
 * Provides typed selectors for common auth operations
 */
export function useAuth() {
  const user = useAuthStore((state): User | null => state.user);
  const isLoading = useAuthStore((state): boolean => state.isLoading);
  const setUser = useAuthStore((state) => state.setUser);
  const setLoading = useAuthStore((state) => state.setLoading);
  const logout = useAuthStore((state) => state.logout);
  const initFromStorage = useAuthStore((state) => state.initFromStorage);

  return {
    user,
    isLoading,
    setUser,
    setLoading,
    logout,
    initFromStorage,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
  };
}
