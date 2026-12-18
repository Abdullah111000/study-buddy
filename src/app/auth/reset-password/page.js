"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/context/Auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { getPasswordError, showToast } from "@/lib/global";
import {
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import ThemeToggle from "@/components/root/Header/ThemeToggle";
import PasswordStrengthMeter from "@/components/auth/PasswordStrengthMeter";
import { cn } from "@/lib/utils";

export default function ResetPasswordPage() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const { handleUpdatePassword } = useAuthContext();
  const router = useRouter();

  const passwordError = getPasswordError(newPassword);
  const confirmError =
    confirmPassword && confirmPassword !== newPassword
      ? "Passwords do not match."
      : !confirmPassword
      ? "Please confirm your new password."
      : "";

  const showPasswordError =
    (touched.newPassword || submitted) && Boolean(passwordError);
  const showConfirmError =
    (touched.confirmPassword || submitted) && Boolean(confirmError);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);

    if (passwordError) return showToast(passwordError, "error");
    if (confirmError) return showToast(confirmError, "error");

    setIsProcessing(true);
    try {
      await handleUpdatePassword(newPassword);
      setIsDone(true);
      showToast("Password updated successfully.", "success");
      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } catch (err) {
      showToast(err.message || "Failed to update password", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col justify-center items-center p-4 bg-background">
      <div className="w-full max-w-md flex justify-end mb-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md p-8 rounded-3xl border border-border/80 bg-card shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="size-12 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
            {isDone ? (
              <CheckCircle2 className="size-6 text-emerald-500" />
            ) : (
              <KeyRound className="size-6" />
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isDone ? "Password Reset Complete" : "Set New Password"}
          </h1>
          <p className="text-xs text-muted-foreground">
            {isDone
              ? "Your password has been changed. Redirecting to dashboard..."
              : "Choose a strong new password to regain access to your account."}
          </p>
        </div>

        {!isDone && (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                New Password
              </label>
              <div className="relative">
                <Lock
                  className={cn(
                    "absolute left-3.5 top-1/2 -translate-y-1/2 size-4",
                    showPasswordError ? "text-rose-500" : "text-muted-foreground"
                  )}
                />
                <Input
                  type={showPassword ? "text" : "password"}
                  aria-invalid={showPasswordError}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setTouched((t) => ({ ...t, newPassword: true }));
                  }}
                  onBlur={() => setTouched((t) => ({ ...t, newPassword: true }))}
                  placeholder="Create a strong password"
                  className={cn(
                    "h-11 pl-10 pr-10 rounded-xl",
                    showPasswordError && "border-rose-500 focus-visible:ring-rose-500/30"
                  )}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <PasswordStrengthMeter password={newPassword} />
              {showPasswordError && (
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                  <AlertCircle className="size-3.5 shrink-0" />
                  <span>{passwordError}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  className={cn(
                    "absolute left-3.5 top-1/2 -translate-y-1/2 size-4",
                    showConfirmError ? "text-rose-500" : "text-muted-foreground"
                  )}
                />
                <Input
                  type={showPassword ? "text" : "password"}
                  aria-invalid={showConfirmError}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setTouched((t) => ({ ...t, confirmPassword: true }));
                  }}
                  onBlur={() =>
                    setTouched((t) => ({ ...t, confirmPassword: true }))
                  }
                  placeholder="Repeat new password"
                  className={cn(
                    "h-11 pl-10 pr-10 rounded-xl",
                    showConfirmError && "border-rose-500 focus-visible:ring-rose-500/30"
                  )}
                />
              </div>
              {showConfirmError && (
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                  <AlertCircle className="size-3.5 shrink-0" />
                  <span>{confirmError}</span>
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isProcessing}
              className="w-full h-11 rounded-xl text-xs font-semibold"
            >
              {isProcessing ? <Spinner /> : "Update Password & Sign In"}
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
