"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  BookOpen,
  ArrowRight,
  Sparkles,
  CalendarCheck,
  BellRing,
  Shield,
  Quote,
  GraduationCap,
  AlertCircle,
} from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import {
  getEmailError,
  getNameError,
  getPasswordError,
  getPasswordStrength,
  showToast,
} from "@/lib/global";
import { useAuthContext } from "@/context/Auth";
import ThemeToggle from "@/components/root/Header/ThemeToggle";
import PasswordStrengthMeter from "@/components/auth/PasswordStrengthMeter";
import { cn } from "@/lib/utils";

const initialState = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const [state, setState] = useState(initialState);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rateLimitNotice, setRateLimitNotice] = useState(false);
  const { handleRegister } = useAuthContext();
  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setState((s) => ({ ...s, [name]: value }));
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const handleBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
  };

  const nameError = getNameError(state.fullName);
  const emailError = getEmailError(state.email);
  const passwordError = getPasswordError(state.password);
  const confirmError =
    state.confirmPassword && state.confirmPassword !== state.password
      ? "Passwords do not match."
      : !state.confirmPassword
      ? "Please confirm your password."
      : "";

  const showNameError = (touched.fullName || submitted) && Boolean(nameError);
  const showEmailError = (touched.email || submitted) && Boolean(emailError);
  const showPasswordError =
    (touched.password || submitted) && Boolean(passwordError);
  const showConfirmError =
    (touched.confirmPassword || submitted) && Boolean(confirmError);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setRateLimitNotice(false);

    if (nameError) return showToast(nameError, "error");
    if (emailError) return showToast(emailError, "error");
    if (passwordError) return showToast(passwordError, "error");
    if (confirmError) return showToast(confirmError, "error");

    const strength = getPasswordStrength(state.password);
    if (!strength.isAcceptable) {
      return showToast(
        "Please choose a stronger password (Medium or Strong).",
        "error"
      );
    }

    setIsProcessing(true);

    try {
      const result = await handleRegister({
        email: state.email.trim(),
        password: state.password,
        fullName: state.fullName.trim(),
        role: "student",
        timezone: "Asia/Karachi",
      });

      showToast("Student account created successfully.", "success");
      setState(initialState);
      setTouched({});
      setSubmitted(false);

      if (result?.session) {
        router.push("/dashboard");
      } else {
        showToast("Registration complete. You can now sign in.", "info");
        router.push("/auth/login");
      }
    } catch (error) {
      console.error("Registration error:", error);
      const msg = error.message || "Registration failed. Please try again.";

      if (msg.toLowerCase().includes("rate limit")) {
        setRateLimitNotice(true);
        showToast(
          "Too many signup attempts right now. Please try again shortly.",
          "error"
        );
      } else {
        showToast(msg, "error");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="relative min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 lg:p-10 bg-background overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-accent/15 rounded-full blur-3xl animate-float-delayed" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(0.45_0.18_265/0.02)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.45_0.18_265/0.02)_1px,transparent_1px)] bg-[size:3.5rem_3.5rem]" />
      </div>

      {/* Top Bar */}
      <div className="w-full max-w-5xl flex justify-end mb-6 px-2">
        <ThemeToggle />
      </div>

      {/* Main Container */}
      <div className="w-full max-w-5xl rounded-3xl border border-border/80 bg-card shadow-2xl shadow-primary/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANEL */}
        <div className="lg:col-span-5 relative bg-gradient-to-br from-primary via-primary/95 to-indigo-950 p-8 sm:p-10 text-white flex flex-col justify-between overflow-hidden">
          <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-64 h-64 rounded-full bg-accent/20 blur-2xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <Link href="/" className="inline-flex items-center gap-2.5 no-underline">
              <div className="flex size-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-white shadow-md">
                <BookOpen className="size-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Study Buddy
              </span>
            </Link>

            <div className="space-y-2 pt-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-amber-300">
                <Sparkles className="size-3" />
                <span>Join Study Buddy</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-snug text-white">
                Stay on top of your academic goals.
              </h2>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                Add assignments, quizzes, and project proposals. Receive 24h
                reminders and keep all deadlines organized in your personal student portal.
              </p>
            </div>

            <div className="space-y-3 pt-3">
              {[
                {
                  icon: CalendarCheck,
                  title: "Smart Deadline Dashboard",
                  desc: "Upcoming, completed and overdue cards",
                },
                {
                  icon: BellRing,
                  title: "24-Hour Automated Alerts",
                  desc: "Timely reminders before deadlines pass",
                },
                {
                  icon: Shield,
                  title: "Private Student Workspace",
                  desc: "Your coursework stays private to your account",
                },
              ].map((feat, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10"
                >
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                    <feat.icon className="size-4 text-amber-300" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">{feat.title}</p>
                    <p className="text-[11px] text-white/70">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-8 border-t border-white/15 mt-8">
            <Quote className="size-5 text-white/50 mb-2" />
            <p className="text-xs italic text-white/90 leading-relaxed">
              &ldquo;Signing up was the best decision for keeping my coursework on track.&rdquo;
            </p>
            <p className="text-[11px] font-semibold text-white/70 mt-1.5">
              — Ali K., Engineering Student
            </p>
          </div>
        </div>

        {/* RIGHT PANEL: Form */}
        <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
                <GraduationCap className="size-3.5 text-primary" />
                <span>Student Registration</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Create Student Account
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Enter your details to start tracking assignments & quizzes
              </p>
            </div>

            {rateLimitNotice && (
              <div className="p-3.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-rose-900 dark:text-rose-200 text-xs space-y-1">
                <div className="flex items-center gap-2 font-bold text-rose-700 dark:text-rose-300">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>Please wait before trying again</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Too many verification emails were requested recently. Please wait a few minutes and retry.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Full Name
                </label>
                <div className="relative">
                  <User
                    className={cn(
                      "absolute left-3.5 top-1/2 -translate-y-1/2 size-4",
                      showNameError ? "text-rose-500" : "text-muted-foreground"
                    )}
                  />
                  <Input
                    type="text"
                    name="fullName"
                    autoComplete="name"
                    aria-invalid={showNameError}
                    value={state.fullName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="e.g. Maryam Khan"
                    className={cn(
                      "h-11 pl-10 rounded-xl bg-background text-sm",
                      showNameError
                        ? "border-rose-500 focus-visible:ring-rose-500/30"
                        : "border-border"
                    )}
                  />
                </div>
                {showNameError && (
                  <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400 pt-0.5">
                    <AlertCircle className="size-3.5 shrink-0" />
                    <span>{nameError}</span>
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Student Email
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
                    name="email"
                    autoComplete="email"
                    aria-invalid={showEmailError}
                    value={state.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="student@gmail.com"
                    className={cn(
                      "h-11 pl-10 rounded-xl bg-background text-sm",
                      showEmailError
                        ? "border-rose-500 focus-visible:ring-rose-500/30"
                        : "border-border"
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

              {/* Password */}
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Password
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
                    name="password"
                    autoComplete="new-password"
                    aria-invalid={showPasswordError}
                    value={state.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Create a strong password"
                    className={cn(
                      "h-11 pl-10 pr-10 rounded-xl bg-background text-sm",
                      showPasswordError
                        ? "border-rose-500 focus-visible:ring-rose-500/30"
                        : "border-border"
                    )}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <PasswordStrengthMeter password={state.password} />
                {showPasswordError && (
                  <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400 pt-0.5">
                    <AlertCircle className="size-3.5 shrink-0" />
                    <span>{passwordError}</span>
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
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
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    autoComplete="new-password"
                    aria-invalid={showConfirmError}
                    value={state.confirmPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Re-enter your password"
                    className={cn(
                      "h-11 pl-10 pr-10 rounded-xl bg-background text-sm",
                      showConfirmError
                        ? "border-rose-500 focus-visible:ring-rose-500/30"
                        : "border-border"
                    )}
                  />
                  <button
                    type="button"
                    aria-label={
                      showConfirmPassword ? "Hide confirm password" : "Show confirm password"
                    }
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {showConfirmError && (
                  <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400 pt-0.5">
                    <AlertCircle className="size-3.5 shrink-0" />
                    <span>{confirmError}</span>
                  </p>
                )}
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={isProcessing}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-primary to-primary/85 hover:from-primary/95 hover:to-primary/75 text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/25 gap-2 mt-2"
              >
                {isProcessing ? <Spinner /> : <ArrowRight className="size-4" />}
                <span>{isProcessing ? "Creating Account..." : "Create Student Account"}</span>
              </Button>
            </form>

            <div className="pt-2 border-t border-border/60 text-center text-xs text-muted-foreground">
              <span>Already have an account? </span>
              <Link
                href="/auth/login"
                className="font-bold text-primary hover:text-primary/80 no-underline"
              >
                Sign in here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
