"use client";

import { useEffect } from "react";
import { useAuthStore, type AuthState } from "@/store/auth.store";

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  const initFromStorage = useAuthStore((s: AuthState) => s.initFromStorage);

  useEffect(() => {
    initFromStorage();
  }, [initFromStorage]);

  return <>{children}</>;
}
