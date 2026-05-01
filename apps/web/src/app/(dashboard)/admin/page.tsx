"use client";

import { useEffect, useState, useCallback, memo } from "react";
import { Shield, Trash2, Crown, User } from "lucide-react";
import { toast } from "sonner";
import { adminService } from "@/lib/service";
import { useAuthStore } from "@/store/auth.store";
import { getErrorMessage } from "@/lib/utils";
import { logger } from "@/lib/logger";
import { Button } from "@/components/ui/Button";
import { UserTableSkeleton } from "@/components/ui/Skeleton";

type UserData = {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
  _count?: {
    tasks: number;
  };
};

export default function AdminPage(): JSX.Element {
  const currentUser = useAuthStore((s) => s.user);
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      const res = await adminService.getUsers(1, 100);
      setUsers(res.data.data || []);
    } catch (err: unknown) {
      const message = getErrorMessage(err);
      toast.error(message);
      logger.error("Failed to fetch users:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser?.role === "ADMIN") {
      fetchUsers();
    }
  }, [currentUser, fetchUsers]);

  const handleRoleToggle = useCallback(async (userId: string, currentRole: string): Promise<void> => {
    const newRole = currentRole === "ADMIN" ? "USER" : "ADMIN";

    if (!confirm(`Change role to ${newRole}?`)) return;

    try {
      await adminService.updateRole(userId, newRole);
      toast.success(`Role updated to ${newRole}`);
      fetchUsers();
    } catch (err: unknown) {
      const message = getErrorMessage(err);
      toast.error(message);
      logger.error("Failed to update role:", err);
    }
  }, [fetchUsers]);

  const handleDelete = useCallback(async (userId: string, userName: string): Promise<void> => {
    if (userId === currentUser?.id) {
      toast.error("You cannot delete your own account");
      return;
    }

    if (!confirm(`Delete user "${userName}" and all their tasks?`)) return;

    try {
      await adminService.deleteUser(userId);
      toast.success("User deleted");
      fetchUsers();
    } catch (err: unknown) {
      const message = getErrorMessage(err);
      toast.error(message);
      logger.error("Failed to delete user:", err);
    }
  }, [currentUser?.id, fetchUsers]);

  if (currentUser?.role !== "ADMIN") {
    return (
      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          <div className="card p-12 text-center">
            <Shield size={48} className="mx-auto mb-4" style={{ color: "var(--text-dim)" }} />
            <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
            <p style={{ color: "var(--text-secondary)" }}>
              You need admin privileges to access this page
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Shield size={32} style={{ color: "var(--accent)" }} />
          <div>
            <h1 className="text-3xl font-semibold">Admin Panel</h1>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Manage users and permissions
            </p>
          </div>
        </div>

        {loading ? (
          <UserTableSkeleton />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table 
                className="w-full"
                role="table"
                aria-label="User management table"
              >
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border)" }}>
                    <th 
                      className="text-left p-4 text-sm font-medium" 
                      style={{ color: "var(--text-secondary)" }}
                      scope="col"
                    >
                      User
                    </th>
                    <th 
                      className="text-left p-4 text-sm font-medium" 
                      style={{ color: "var(--text-secondary)" }}
                      scope="col"
                    >
                      Email
                    </th>
                    <th 
                      className="text-left p-4 text-sm font-medium" 
                      style={{ color: "var(--text-secondary)" }}
                      scope="col"
                    >
                      Role
                    </th>
                    <th 
                      className="text-left p-4 text-sm font-medium" 
                      style={{ color: "var(--text-secondary)" }}
                      scope="col"
                    >
                      Tasks
                    </th>
                    <th 
                      className="text-left p-4 text-sm font-medium" 
                      style={{ color: "var(--text-secondary)" }}
                      scope="col"
                    >
                      Joined
                    </th>
                    <th 
                      className="text-right p-4 text-sm font-medium" 
                      style={{ color: "var(--text-secondary)" }}
                      scope="col"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <UserRow
                      key={user.id}
                      user={user}
                      isCurrentUser={user.id === currentUser?.id}
                      onRoleToggle={handleRoleToggle}
                      onDelete={handleDelete}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const UserRow = memo(function UserRow({
  user,
  isCurrentUser,
  onRoleToggle,
  onDelete,
}: {
  user: UserData;
  isCurrentUser: boolean;
  onRoleToggle: (userId: string, currentRole: string) => void;
  onDelete: (userId: string, userName: string) => void;
}): JSX.Element {
  const handleRoleToggle = useCallback(() => {
    onRoleToggle(user.id, user.role);
  }, [user.id, user.role, onRoleToggle]);

  const handleDelete = useCallback(() => {
    onDelete(user.id, user.name);
  }, [user.id, user.name, onDelete]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const firstButton = e.currentTarget.querySelector('button');
      (firstButton as HTMLButtonElement)?.click();
    }
  }, []);

  const formattedDate = new Date(user.createdAt).toLocaleDateString();
  const userInitial = user.name.charAt(0).toUpperCase();
  const taskCount = user._count?.tasks || 0;

  return (
    <tr
      style={{ borderBottom: "1px solid var(--border)" }}
      className="hover:bg-[--surface-2] transition-colors"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <td className="p-4">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium"
            style={{
              background: user.role === "ADMIN" ? "var(--accent)" : "var(--surface-3)",
              color: user.role === "ADMIN" ? "white" : "var(--text-secondary)",
            }}
            aria-hidden="true"
          >
            {userInitial}
          </div>
          <span className="font-medium">{user.name}</span>
        </div>
      </td>
      <td className="p-4" style={{ color: "var(--text-secondary)" }}>
        {user.email}
      </td>
      <td className="p-4">
        {user.role === "ADMIN" ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[--accent]/10 text-[--accent] border border-[--accent]/20">
            <Crown size={12} aria-hidden="true" />
            Admin
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[--surface-3] text-[--text-secondary] border border-[--border]">
            <User size={12} aria-hidden="true" />
            User
          </span>
        )}
      </td>
      <td className="p-4" style={{ color: "var(--text-secondary)" }}>
        {taskCount}
      </td>
      <td className="p-4" style={{ color: "var(--text-secondary)" }}>
        {formattedDate}
      </td>
      <td className="p-4">
        <div className="flex items-center justify-end gap-2">
          <Button
            onClick={handleRoleToggle}
            disabled={isCurrentUser}
            variant="ghost"
            className="text-xs"
            aria-label={`${user.role === "ADMIN" ? "Demote" : "Promote"} ${user.name}`}
          >
            {user.role === "ADMIN" ? "Demote" : "Promote"}
          </Button>
          <button
            onClick={handleDelete}
            disabled={isCurrentUser}
            className="p-2 rounded-lg hover:bg-[--danger]/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ color: "var(--danger)" }}
            aria-label={`Delete user ${user.name}`}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
});
