"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BookOpen,
  ArrowRight,
  ArrowLeft,
  Mail,
  CheckCircle2,
  KeyRound,
  Sparkles,
} from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { getEmailError, showToast } from "@/lib/global";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthContext } from "@/context/Auth";
import ThemeToggle from "@/components/root/Header/ThemeToggle";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const { handleResetPassword } = useAuthContext();

  const emailError = getEmailError(email);
  const showEmailError = (touched || submitted) && Boolean(emailError);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);

    if (emailError) {
      return showToast(emailError, "error");
    }

    setIsProcessing(true);
    try {
      await handleResetPassword(email.trim());
      setIsSent(true);
      showToast("Password reset link sent to your email", "success");
    } catch (err) {
      showToast(err.message || "Failed to send reset link", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="relative min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 lg:p-10 bg-background overflow-hidden">
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-10 left-1/3 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-10 right-1/3 w-96 h-96 bg-accent/15 rounded-full blur-3xl animate-float-delayed" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(0.45_0.18_265/0.02)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.45_0.18_265/0.02)_1px,transparent_1px)] bg-[size:3.5rem_3.5rem]" />
      </div>

      <div className="w-full max-w-md flex items-center justify-between mb-6 px-1">
        <Link
          href="/auth/login"
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground no-underline transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Sign In</span>
        </Link>
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md rounded-3xl border border-border/80 bg-card p-8 sm:p-10 shadow-2xl shadow-primary/5 space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-xs">
            {isSent ? (
              <CheckCircle2 className="size-6 text-emerald-500" />
            ) : (
              <KeyRound className="size-6" />
            )}
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              {isSent ? "Check your email" : "Reset password"}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {isSent
                ? `We sent a recovery link to ${email}`
                : "Enter your registered email and we'll send a password recovery link."}
            </p>
          </div>
        </div>

        {isSent ? (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              Didn&apos;t receive the email? Check your spam folder or try again in a few minutes.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsSent(false)}
              className="w-full h-11 rounded-xl text-xs font-semibold"
            >
              Try another email
            </Button>
            <Link href="/auth/login" className="block text-center no-underline">
              <Button className="w-full h-11 rounded-xl font-semibold text-xs">
                Back to Sign In
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className={cn(
                    "absolute left-3.5 top-1/2 -translate-y-1/2 size-4",
                    showEmailError ? "text-rose-500" : "text-muted-foreground"
                  )}
                />
                <Input
                  type="email"
                  aria-invalid={showEmailError}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setTouched(true);
                  }}
                  onBlur={() => setTouched(true)}
                  placeholder="student@gmail.com"
                  className={cn(
                    "h-12 pl-10 rounded-xl bg-background focus:ring-2 text-sm",
                    showEmailError
                      ? "border-rose-500 focus:ring-rose-500/20"
                      : "border-border focus:ring-primary/20"
                  )}
                />
              </div>
              {showEmailError && (
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400 pt-0.5">
                  <AlertCircle className="size-3.5 shrink-0" />
                  <span>{emailError}</span>
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isProcessing}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-primary/85 hover:from-primary/95 hover:to-primary/75 text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/25 gap-2"
            >
              {isProcessing ? <Spinner /> : <ArrowRight className="size-4" />}
              <span>{isProcessing ? "Sending..." : "Send Reset Link"}</span>
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
