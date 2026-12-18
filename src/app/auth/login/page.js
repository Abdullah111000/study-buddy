"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  BookOpen,
  ArrowRight,
  Sparkles,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Quote,
  AlertCircle,
} from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { getEmailError, showToast } from "@/lib/global";
import { useAuthContext } from "@/context/Auth";
import ThemeToggle from "@/components/root/Header/ThemeToggle";
import { cn } from "@/lib/utils";

const initialState = { email: "", password: "" };

export default function LoginPage() {
  const { handleLogin } = useAuthContext();
  const [state, setState] = useState(initialState);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setState((s) => ({ ...s, [name]: value }));
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const handleBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
  };

  const emailError = getEmailError(state.email);
  const passwordError = !state.password ? "Password is required." : "";
  const showEmailError = (touched.email || submitted) && Boolean(emailError);
  const showPasswordError =
    (touched.password || submitted) && Boolean(passwordError);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);

    if (emailError) return showToast(emailError, "error");
    if (passwordError) return showToast(passwordError, "error");

    setIsProcessing(true);

    try {
      await handleLogin(state.email.trim(), state.password);
      showToast("Signed in successfully. Welcome back.", "success");
      router.push("/dashboard");
    } catch (error) {
      console.error("Login failed:", error);
      const msg =
        error.message ||
        "Invalid email or password. Please verify your credentials.";
      showToast(msg, "error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="relative min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 lg:p-10 bg-background overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-accent/15 rounded-full blur-3xl animate-float-delayed" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(0.45_0.18_265/0.02)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.45_0.18_265/0.02)_1px,transparent_1px)] bg-[size:3.5rem_3.5rem]" />
      </div>

      {/* Top Bar with Theme Toggle */}
      <div className="w-full max-w-5xl flex justify-end mb-6 px-2">
        <ThemeToggle />
      </div>

      {/* Main Split Layout Container */}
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
                <span>Academic Productivity Platform</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-snug text-white">
                Master every deadline with calm confidence.
              </h2>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                Keep your assignments, quizzes, and project proposals organized
                in one personal dashboard with proactive 24-hour reminders.
              </p>
            </div>

            <div className="space-y-3 pt-3">
              {[
                {
                  icon: Clock,
                  title: "24-Hour Smart Reminders",
                  desc: "Automated alerts before submission",
                },
                {
                  icon: CheckCircle2,
                  title: "Academic Categories",
                  desc: "Assignments, Quizzes, Projects & Proposals",
                },
                {
                  icon: ShieldCheck,
                  title: "Private & Secure Accounts",
                  desc: "Protected personal records for every student",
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
              &ldquo;Study Buddy transformed my semester. I haven&apos;t missed a
              single assignment submission since I started using it!&rdquo;
            </p>
            <p className="text-[11px] font-semibold text-white/70 mt-1.5">
              — Fatima R., Computer Science Student
            </p>
          </div>
        </div>

        {/* RIGHT PANEL: Direct Sign-In Form */}
        <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-7">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5 text-primary" />
                <span>Student & Admin Portal</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Welcome back
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Sign in with your registered account credentials
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Email Field */}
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
                    name="email"
                    autoComplete="email"
                    aria-invalid={showEmailError}
                    value={state.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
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

              {/* Password Field */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Password
                  </label>
                  <Link
                    href="/auth/forgot-password"
                    className="text-xs font-semibold text-primary hover:text-primary/80 no-underline transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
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
                    autoComplete="current-password"
                    aria-invalid={showPasswordError}
                    value={state.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter your password"
                    className={cn(
                      "h-12 pl-10 pr-10 rounded-xl bg-background focus:ring-2 text-sm",
                      showPasswordError
                        ? "border-rose-500 focus:ring-rose-500/20"
                        : "border-border focus:ring-primary/20"
                    )}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {showPasswordError && (
                  <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400 pt-0.5">
                    <AlertCircle className="size-3.5 shrink-0" />
                    <span>{passwordError}</span>
                  </p>
                )}
              </div>

              {/* Sign In Button */}
              <Button
                type="submit"
                disabled={isProcessing}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-primary/85 hover:from-primary/95 hover:to-primary/75 text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300 gap-2 mt-2"
              >
                {isProcessing ? (
                  <Spinner />
                ) : (
                  <ArrowRight className="size-4" />
                )}
                <span>
                  {isProcessing ? "Signing in..." : "Sign In to Study Buddy"}
                </span>
              </Button>
            </form>

            {/* Switch to Register link */}
            <div className="pt-2 border-t border-border/60 text-center text-xs text-muted-foreground">
              <span>Don&apos;t have an account? </span>
              <Link
                href="/auth/register"
                className="font-bold text-primary hover:text-primary/80 no-underline transition-colors"
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
