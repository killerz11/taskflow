import { create, type StoreApi } from "zustand";
import { tokenStore } from "@/lib/api";

type User = {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
};

export type AuthState = {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  initFromStorage: () => void;
};

export const useAuthStore = create<AuthState>()((set: StoreApi<AuthState>['setState']) => ({
  user: null,
  isLoading: true,

  setUser: (user: User | null): void => {
    set({ user });
    if (user) localStorage.setItem("user", JSON.stringify(user));
  },

  setLoading: (isLoading: boolean): void => set({ isLoading }),

  logout: (): void => {
    tokenStore.clear();
    localStorage.removeItem("user");
    set({ user: null });
  },

  initFromStorage: (): void => {
    try {
      const raw = localStorage.getItem("user");
      const token = tokenStore.getAccess();
      if (raw && token) {
        set({ user: JSON.parse(raw), isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },
}));
