"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Eye, EyeOff, Zap } from "lucide-react";
import { LoginSchema, type LoginInput } from "@taskflow/types";
import { authService } from "@/lib/service";
import { tokenStore } from "@/lib/api";
import { useAuthStore } from "@/store/auth.store";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function LoginPage(): JSX.Element {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(LoginSchema) });

  const onSubmit = async (data: LoginInput): Promise<void> => {
    try {
      const res = await authService.login(data);
      const { user, accessToken, refreshToken } = res.data.data;

      tokenStore.set(accessToken, refreshToken);
      setUser(user);

      toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
      router.push("/dashboard");
    } catch (err: unknown) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div
      className="card p-8 animate-fade-up shadow-2xl"
      style={{ boxShadow: "0 0 60px rgba(99,102,241,0.08)" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-8">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: "var(--accent)" }}
          aria-hidden="true"
        >
          <Zap size={16} className="text-white" />
        </div>
        <span
          className="font-semibold text-lg tracking-tight"
          style={{ color: "var(--text-primary)" }}
        >
          TaskFlow
        </span>
      </div>

      <h1 className="text-2xl font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
        Welcome back
      </h1>
      <p className="text-sm mb-8" style={{ color: "var(--text-secondary)" }}>
        Sign in to your account to continue
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" aria-label="Login form">
        <Input
          {...register("email")}
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
          error={errors.email?.message}
        />

        <div>
          <label
            htmlFor="input-password"
            className="block text-xs font-medium mb-1.5"
            style={{ color: "var(--text-secondary)" }}
          >
            Password<span aria-label="required"> *</span>
          </label>
          <div className="relative">
            <input
              {...register("password")}
              id="input-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="input pr-10"
              autoComplete="current-password"
              required
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "input-password-error" : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
              style={{ color: "var(--text-dim)" }}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.password && (
            <p
              id="input-password-error"
              role="alert"
              className="text-xs mt-1"
              style={{ color: "var(--danger)" }}
            >
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          loading={isSubmitting}
          className="w-full mt-2"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="text-center text-sm mt-6" style={{ color: "var(--text-secondary)" }}>
        No account?{" "}
        <Link
          href="/register"
          className="font-medium hover:underline"
          style={{ color: "var(--accent-glow)" }}
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
