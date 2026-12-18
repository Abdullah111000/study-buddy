"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAuthContext } from "@/context/Auth";
import { getAllTasksForAdmin } from "@/services/tasks";
import { getAllProfilesForAdmin } from "@/services/profiles";
import { createClient } from "@/lib/supabase/client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { showToast } from "@/lib/global";
import {
  ShieldAlert,
  Users,
  BookOpen,
  CheckCircle2,
  Clock,
  RotateCw,
  GraduationCap,
  Calendar,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Megaphone,
  Send,
  ShieldCheck,
  Layers,
  Activity,
  Plus,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export default function AdminOverviewView() {
  const { user } = useAuthContext();
  const [profiles, setProfiles] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Quick broadcast announcement
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [isSendingBroadcast, setIsSendingBroadcast] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [fetchedProfiles, fetchedTasks] = await Promise.all([
        getAllProfilesForAdmin(),
        getAllTasksForAdmin(),
      ]);
      setProfiles(fetchedProfiles);
      setAllTasks(fetchedTasks);
    } catch (err) {
      console.warn("Load error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleQuickBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) {
      return showToast("Please enter both title and announcement message", "error");
    }

    const students = profiles.filter((p) => p.role === "student");
    if (students.length === 0) {
      return showToast("No registered students yet to broadcast to", "error");
    }

    setIsSendingBroadcast(true);
    try {
      const supabase = createClient();
      const notifs = students.map((s) => ({
        user_id: s.id,
        title: `Announcement: ${broadcastTitle.trim()}`,
        message: broadcastMessage.trim(),
        channel: "in_app",
        scheduled_for: new Date().toISOString(),
        sent_at: new Date().toISOString(),
      }));

      const { error } = await supabase.from("notifications").insert(notifs);
      if (error) throw error;

      showToast(`Announcement sent to ${students.length} student(s)!`, "success");
      setBroadcastTitle("");
      setBroadcastMessage("");
    } catch (err) {
      showToast(err.message || "Failed to send announcement", "error");
    } finally {
      setIsSendingBroadcast(false);
    }
  };

  // Metrics
  const metrics = useMemo(() => {
    const totalStudents = profiles.filter((p) => p.role === "student").length;
    const totalAdmins = profiles.filter((p) => p.role === "admin").length;
    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter((t) => t.status === "completed").length;
    const pendingTasks = allTasks.filter((t) => t.status === "pending").length;

    const now = Date.now();
    const overdueTasks = allTasks.filter(
      (t) => t.status === "pending" && new Date(t.due_at).getTime() < now
    ).length;

    const completionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      totalStudents,
      totalAdmins,
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      completionRate,
    };
  }, [profiles, allTasks]);

  // Recent 4 students (only real students, exclude admin)
  const recentStudents = useMemo(() => {
    return profiles.filter((p) => p.role === "student").slice(0, 4);
  }, [profiles]);

  // Recent 5 tasks
  const recentTasks = useMemo(() => {
    return allTasks.slice(0, 5);
  }, [allTasks]);

  return (
    <div className="space-y-6">
      {/* ══════════════════════════════════════════════════
          HERO EXECUTIVE BANNER
         ══════════════════════════════════════════════════ */}
      <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-500/15 via-primary/10 to-indigo-900/10 border border-amber-500/30 shadow-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-200 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border border-amber-500/30">
                <ShieldAlert className="size-3.5 text-amber-600 dark:text-amber-400" />
                <span>Executive Admin Console</span>
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live Overview</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Welcome back, {user?.fullName || "Administrator"}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Monitor registered students, review their tasks and completion status, and send campus-wide announcements from one console.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Button
              onClick={loadData}
              disabled={isLoading}
              variant="outline"
              className="rounded-xl h-11 px-4 text-xs font-semibold gap-2 bg-background/80 shadow-xs"
            >
              <RotateCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
              <span>Refresh Stats</span>
            </Button>
            <Link href="/dashboard/admin/broadcast">
              <Button className="rounded-xl h-11 px-4 text-xs font-semibold gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white shadow-md shadow-amber-600/25">
                <Megaphone className="size-4" />
                <span>Broadcast Alert</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          4 EXECUTIVE KPI TILES
         ══════════════════════════════════════════════════ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/dashboard/admin/students" className="block no-underline">
          <Card className="border border-border/80 shadow-xs hover:border-primary/50 hover:shadow-md transition-all cursor-pointer">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Enrolled Students
                </p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                  {metrics.totalStudents}
                </h3>
                <p className="text-[11px] text-primary font-medium flex items-center gap-1">
                  <span>Manage Directory</span>
                  <ArrowRight className="size-3" />
                </p>
              </div>
              <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <Users className="size-6" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/admin/tasks" className="block no-underline">
          <Card className="border border-border/80 shadow-xs hover:border-blue-500/50 hover:shadow-md transition-all cursor-pointer">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Coursework Tasks
                </p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                  {metrics.totalTasks}
                </h3>
                <p className="text-[11px] text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1">
                  <span>{metrics.pendingTasks} pending submissions</span>
                  <ArrowRight className="size-3" />
                </p>
              </div>
              <div className="size-12 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <BookOpen className="size-6" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Card className="border border-border/80 shadow-xs">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Completion Rate
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                {metrics.completionRate}%
              </h3>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                {metrics.completedTasks} tasks turned in
              </p>
            </div>
            <div className="size-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <TrendingUp className="size-6" />
            </div>
          </CardContent>
        </Card>

        <Link href="/dashboard/admin/tasks" className="block no-underline">
          <Card className="border border-border/80 shadow-xs hover:border-rose-500/50 hover:shadow-md transition-all cursor-pointer">
            <CardContent className="p-5 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Overdue Submissions
                </p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                  {metrics.overdueTasks}
                </h3>
                <p className="text-[11px] font-medium text-rose-500 flex items-center gap-1">
                  <span>{metrics.overdueTasks > 0 ? "Requires review" : "Zero overdue"}</span>
                  <ArrowRight className="size-3" />
                </p>
              </div>
              <div className="size-12 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <AlertTriangle className="size-6" />
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* ══════════════════════════════════════════════════
          TWO-COLUMN WORKSPACE: RECENT ACTIVITY & DIRECTORY
         ══════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Recent Coursework & Quick Announcement */}
        <div className="lg:col-span-8 space-y-6">
          {/* Recent Tasks Card */}
          <Card className="border border-border/80 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <BookOpen className="size-4.5 text-primary" />
                  <span>Recent Coursework Submissions</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Latest assignments and quizzes logged across students
                </CardDescription>
              </div>
              <Link href="/dashboard/admin/tasks">
                <Button variant="ghost" size="sm" className="rounded-xl text-xs gap-1 text-primary">
                  <span>View All Coursework</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="py-12 text-center">
                  <Spinner className="size-6 mx-auto text-primary" />
                  <p className="text-xs text-muted-foreground mt-2">Loading tasks...</p>
                </div>
              ) : recentTasks.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground text-xs">
                  No coursework recorded in the system yet.
                </div>
              ) : (
                <div className="divide-y divide-border/60">
                  {recentTasks.map((t) => {
                    const cat =
                      siteConfig.categories.find((c) => c.value === t.category) || {
                        label: t.category,
                        color: "bg-muted text-muted-foreground",
                      };
                    const isOverdue =
                      t.status === "pending" &&
                      new Date(t.due_at).getTime() < Date.now();

                    return (
                      <div
                        key={t.id}
                        className="py-3 flex items-center justify-between gap-3 text-xs hover:bg-muted/30 px-2 rounded-xl transition-colors"
                      >
                        <div className="space-y-0.5">
                          <p className="font-bold text-foreground text-sm">{t.title}</p>
                          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                            <span className={cn("px-1.5 py-0.2 rounded font-bold uppercase text-[9px] border", cat.color)}>
                              {cat.label}
                            </span>
                            <span>By: <b>{t.profile?.full_name || "Student"}</b></span>
                            <span>• Due: {new Date(t.due_at).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            t.status === "completed"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : isOverdue
                              ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 font-extrabold animate-pulse"
                              : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          }`}
                        >
                          {isOverdue ? "Overdue" : t.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Broadcast Announcement */}
          <Card className="border border-border/80 shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                <Megaphone className="size-4" />
                <span>Quick Announcement</span>
              </div>
              <CardTitle className="text-base font-bold">
                Broadcast Alert to Enrolled Students
              </CardTitle>
              <CardDescription className="text-xs">
                Send an immediate notification that appears in every student&apos;s header bell icon.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleQuickBroadcast} className="space-y-3.5">
                <Input
                  type="text"
                  required
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  placeholder="Announcement Title (e.g. Midterm Results Posted, Library Closed...)"
                  className="h-10 rounded-xl bg-card border-border text-sm"
                />
                <Textarea
                  required
                  rows={2}
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  placeholder="Write message details for students..."
                  className="rounded-xl bg-card border-border text-sm"
                />
                <div className="flex items-center justify-between pt-1">
                  <p className="text-[11px] text-muted-foreground">
                    Will be sent to <b>{metrics.totalStudents} enrolled student(s)</b>
                  </p>
                  <Button
                    type="submit"
                    disabled={isSendingBroadcast}
                    size="sm"
                    className="rounded-xl h-9 px-4 text-xs font-semibold gap-1.5"
                  >
                    {isSendingBroadcast ? <Spinner /> : <Send className="size-3.5" />}
                    <span>{isSendingBroadcast ? "Sending..." : "Send Announcement"}</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Students Quick List & Category Stats */}
        <div className="lg:col-span-4 space-y-6">
          {/* Enrolled Students Widget */}
          <Card className="border border-border/80 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Users className="size-4.5 text-primary" />
                  <span>Enrolled Students</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  {metrics.totalStudents} active student accounts
                </CardDescription>
              </div>
              <Link href="/dashboard/admin/students">
                <Button variant="ghost" size="sm" className="rounded-xl text-xs gap-1 text-primary">
                  <span>Manage</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="py-8 text-center">
                  <Spinner className="size-5 mx-auto text-primary" />
                </div>
              ) : recentStudents.length === 0 ? (
                <p className="text-xs text-muted-foreground py-6 text-center">
                  No students enrolled yet.
                </p>
              ) : (
                <div className="divide-y divide-border/60">
                  {recentStudents.map((s) => {
                    const initials = (s.full_name || "S")
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2);

                    return (
                      <div
                        key={s.id}
                        className="py-3 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="size-8 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                            {initials}
                          </div>
                          <div>
                            <p className="font-bold text-foreground">
                              {s.full_name || "Anonymous User"}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {s.tasksCount || 0} tasks assigned
                            </p>
                          </div>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            s.role === "admin"
                              ? "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                              : "bg-primary/10 text-primary"
                          }`}
                        >
                          {s.role}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Coursework Distribution */}
          <Card className="border border-border/80 shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center justify-between">
                <span>Category Breakdown</span>
                <Layers className="size-4 text-muted-foreground" />
              </CardTitle>
              <CardDescription className="text-xs">
                Coursework types across university
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {siteConfig.categories.map((cat) => {
                const count = allTasks.filter((t) => t.category === cat.value).length;
                const pct =
                  allTasks.length > 0 ? Math.round((count / allTasks.length) * 100) : 0;

                return (
                  <div key={cat.value} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>{cat.label}</span>
                      <span className="text-muted-foreground">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
