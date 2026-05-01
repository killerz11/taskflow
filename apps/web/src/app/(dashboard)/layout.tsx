"use client";

import { usePathname, useRouter } from "next/navigation";
import { Zap, LayoutDashboard, ListTodo, Users, LogOut } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { tokenStore } from "@/lib/api";
import { authService } from "@/lib/service";
import { toast } from "sonner";
import ProtectedRoute from "@/components/ProtectedRoute";
import { logger } from "@/lib/logger";
import { useCallback, memo } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = useCallback(async (): Promise<void> => {
    try {
      const refreshToken = tokenStore.getRefresh();
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
    } catch (err: unknown) {
      logger.error("Logout error:", err);
    } finally {
      logout();
      toast.success("Logged out successfully");
      router.push("/login");
    }
  }, [logout, router]);

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex">
        {/* Sidebar */}
        <aside
          className="w-64 border-r flex flex-col"
          style={{
            background: "var(--surface-1)",
            borderColor: "var(--border)",
          }}
          aria-label="Main navigation"
        >
          {/* Logo */}
          <div className="p-6 border-b" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "var(--accent)" }}
                aria-hidden="true"
              >
                <Zap size={16} className="text-white" />
              </div>
              <span className="font-semibold text-lg">TaskFlow</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1" aria-label="Primary navigation">
            <NavLink href="/dashboard" icon={<LayoutDashboard size={18} />}>
              Dashboard
            </NavLink>
            <NavLink href="/tasks" icon={<ListTodo size={18} />}>
              Tasks
            </NavLink>
            {user?.role === "ADMIN" && (
              <NavLink href="/admin" icon={<Users size={18} />}>
                Admin Panel
              </NavLink>
            )}
          </nav>

          {/* User info */}
          <div className="p-4 border-t" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center gap-3 mb-3" aria-label="User information">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium"
                style={{
                  background: "var(--accent)",
                  color: "white",
                }}
                aria-hidden="true"
              >
                {user?.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <p
                  className="text-xs truncate"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {user?.email}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="btn-ghost w-full justify-start gap-2"
              aria-label="Logout from application"
            >
              <LogOut size={16} aria-hidden="true" />
              Logout
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main 
          className="flex-1 overflow-auto" 
          style={{ background: "var(--bg)" }}
          role="main"
          aria-label="Main content"
        >
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}

const NavLink = memo(function NavLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const isActive = pathname === href;

  const handleClick = useCallback(() => {
    router.push(href);
  }, [router, href]);

  return (
    <button
      onClick={handleClick}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
      style={{
        background: isActive ? "var(--surface-2)" : "transparent",
        color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
      }}
      aria-current={isActive ? "page" : undefined}
      aria-label={`Navigate to ${children}`}
    >
      <span aria-hidden="true">{icon}</span>
      {children}
    </button>
  );
});
