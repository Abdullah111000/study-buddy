"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/context/Auth";
import { useTasks } from "@/hooks/useTasks";
import SummaryCard from "@/components/dashboard/SummaryCard";
import UpcomingTasks from "@/components/dashboard/UpcomingTasks";
import AdminOverviewView from "@/components/admin/AdminOverviewView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Plus,
  Clock,
  AlertTriangle,
  Sparkles,
  BookOpen,
  Calendar,
  CheckCircle2,
  BellRing,
  ArrowRight,
  ShieldCheck,
  MapPin,
  GraduationCap,
} from "lucide-react";
import { siteConfig } from "@/config/site";

export default function DashboardHomePage() {
  const router = useRouter();
  const { user, isAdmin } = useAuthContext();
  const { stats, tasks, setFilterStatus } = useTasks();

  // If the authenticated user is an ADMIN, display the Executive Admin Overview Dashboard!
  if (isAdmin) {
    return <AdminOverviewView />;
  }

  // Otherwise, display the Student Personal Dashboard
  const displayName = user?.fullName || "Student";
  const timezone = user?.timezone || "Asia/Karachi";

  // Category counts
  const categoryStats = siteConfig.categories.map((cat) => {
    const count = tasks.filter((t) => t.category === cat.value).length;
    const completedCount = tasks.filter(
      (t) => t.category === cat.value && t.status === "completed"
    ).length;
    const percent = count > 0 ? Math.round((completedCount / count) * 100) : 0;
    return { ...cat, count, completedCount, percent };
  });

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 border border-primary/20 shadow-xs">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-primary/15 text-primary text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <GraduationCap className="size-3.5" />
              <span>Student Dashboard</span>
            </span>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3 text-primary" />
              <span>{timezone}</span>
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Welcome back, {displayName}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl">
            {stats.dueSoon > 0
              ? `You have ${stats.dueSoon} task${stats.dueSoon > 1 ? "s" : ""} due within the next 24 hours. Keep up the momentum!`
              : "All your deadlines, assignments, and quizzes are organized in one place."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link href="/dashboard/tasks/new">
            <Button className="rounded-xl gap-2 shadow-md shadow-primary/25 h-10 px-4 text-xs font-semibold">
              <Plus className="size-4" />
              <span>Add New Task</span>
            </Button>
          </Link>
          <Link href="/dashboard/notifications">
            <Button variant="outline" className="rounded-xl gap-2 h-10 px-4 text-xs font-semibold">
              <BellRing className="size-4" />
              <span>Notifications</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Urgent Alert Banner (if tasks due soon or overdue) */}
      {(stats.dueSoon > 0 || stats.overdue > 0) && (
        <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 dark:text-amber-200">
          <div className="flex items-start sm:items-center gap-3">
            <div className="size-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
              <AlertTriangle className="size-4" />
            </div>
            <div>
              <p className="text-xs font-bold">
                Action Required: Deadlines Approaching!
              </p>
              <p className="text-[11px] opacity-90">
                {stats.dueSoon > 0 && `${stats.dueSoon} due within 24 hours. `}
                {stats.overdue > 0 && `${stats.overdue} currently overdue.`}
              </p>
            </div>
          </div>

          <Link href="/dashboard/tasks">
            <Button
              size="sm"
              onClick={() => setFilterStatus(stats.dueSoon > 0 ? "due_soon" : "overdue")}
              className="rounded-xl h-8 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white shrink-0"
            >
              Review Deadlines
            </Button>
          </Link>
        </div>
      )}

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          type="total"
          count={stats.total}
          subtext={`${stats.pending} pending tasks`}
          onClick={() => {
            setFilterStatus("all");
            router.push("/dashboard/tasks");
          }}
        />
        <SummaryCard
          type="due_soon"
          count={stats.dueSoon}
          subtext="Within next 24 hours"
          onClick={() => {
            setFilterStatus("due_soon");
            router.push("/dashboard/tasks");
          }}
        />
        <SummaryCard
          type="completed"
          count={stats.completed}
          subtext={
            stats.total > 0
              ? `${Math.round((stats.completed / stats.total) * 100)}% completion rate`
              : "No tasks yet"
          }
          onClick={() => {
            setFilterStatus("completed");
            router.push("/dashboard/tasks");
          }}
        />
        <SummaryCard
          type="overdue"
          count={stats.overdue}
          subtext={stats.overdue > 0 ? "Needs attention" : "Zero overdue"}
          onClick={() => {
            setFilterStatus("overdue");
            router.push("/dashboard/tasks");
          }}
        />
      </div>

      {/* Grid: Upcoming Tasks + Category Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <UpcomingTasks limit={5} />
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="border border-border/80 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center justify-between">
                <span>Category Breakdown</span>
                <BookOpen className="size-4 text-muted-foreground" />
              </CardTitle>
              <CardDescription className="text-xs">
                Your tasks grouped by academic type
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {categoryStats.map((cat) => (
                <div key={cat.value} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-foreground">
                      {cat.label}
                    </span>
                    <span className="text-muted-foreground text-[11px]">
                      {cat.completedCount} / {cat.count} done ({cat.percent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-300 rounded-full"
                      style={{ width: `${cat.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border border-primary/20 bg-primary/5 shadow-xs">
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center gap-2 text-primary font-bold text-xs">
                <Sparkles className="size-4" />
                <span>Study Buddy Pro Tip</span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Study Buddy automatically creates an in-app reminder 24 hours before your due date. Make sure to check the bell menu in the header!
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
