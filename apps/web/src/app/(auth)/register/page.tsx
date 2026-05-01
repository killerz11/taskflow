"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Eye, EyeOff, Zap } from "lucide-react";
import { RegisterSchema, type RegisterInput } from "@taskflow/types";
import { authService } from "@/lib/service";
import { tokenStore } from "@/lib/api";
import { useAuthStore } from "@/store/auth.store";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function RegisterPage(): JSX.Element {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(RegisterSchema) });

  const onSubmit = async (data: RegisterInput): Promise<void> => {
    try {
      const res = await authService.register(data);
      const { user, accessToken, refreshToken } = res.data.data;

      tokenStore.set(accessToken, refreshToken);
      setUser(user);

      toast.success("Account created! Welcome to TaskFlow.");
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
      <div className="flex items-center gap-2.5 mb-8">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: "var(--accent)" }}
          aria-hidden="true"
        >
          <Zap size={16} className="text-white" />
        </div>
        <span className="font-semibold text-lg tracking-tight">TaskFlow</span>
      </div>

      <h1 className="text-2xl font-semibold mb-1">Create account</h1>
      <p className="text-sm mb-8" style={{ color: "var(--text-secondary)" }}>
        Get started with TaskFlow for free
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" aria-label="Registration form">
        <Input
          {...register("name")}
          label="Full name"
          type="text"
          placeholder="Atharva Mutkule"
          autoComplete="name"
          required
          error={errors.name?.message}
        />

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
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              className="input pr-10"
              autoComplete="new-password"
              required
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "input-password-error" : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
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
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="text-center text-sm mt-6" style={{ color: "var(--text-secondary)" }}>
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium hover:underline"
          style={{ color: "var(--accent-glow)" }}
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
