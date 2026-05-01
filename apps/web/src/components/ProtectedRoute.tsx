"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore, type AuthState } from "@/store/auth.store";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

export default function ProtectedRoute({
  children,
  adminOnly = false,
}: ProtectedRouteProps): JSX.Element | null {
  const router = useRouter();
  const user = useAuthStore((state: AuthState) => state.user);
  const isLoading = useAuthStore((state: AuthState) => state.isLoading);

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login");
      } else if (adminOnly && user.role !== "ADMIN") {
        router.push("/dashboard");
      }
    }
  }, [user, isLoading, adminOnly, router]);

  if (isLoading) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        role="status"
        aria-live="polite"
        aria-label="Verifying authentication"
      >
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user || (adminOnly && user.role !== "ADMIN")) {
    return null;
  }

  return <>{children}</>;
}
