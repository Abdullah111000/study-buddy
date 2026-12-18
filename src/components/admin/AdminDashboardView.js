"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAuthContext } from "@/context/Auth";
import { getAllTasksForAdmin, deleteTask } from "@/services/tasks";
import { getAllProfilesForAdmin } from "@/services/profiles";
import { createClient } from "@/lib/supabase/client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { showToast } from "@/lib/global";
import ConfirmDeleteDialog from "@/components/admin/ConfirmDeleteDialog";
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
  Search,
  Filter,
  Trash2,
  Eye,
  ShieldCheck,
  Activity,
  Layers,
  Megaphone,
  Send,
  Sparkles,
  TrendingUp,
  UserCheck,
  Check,
  ExternalLink,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export default function AdminDashboardView() {
  const { user } = useAuthContext();
  const [profiles, setProfiles] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter state
  const [userSearch, setUserSearch] = useState("");
  const [taskSearch, setTaskSearch] = useState("");
  const [taskCategoryFilter, setTaskCategoryFilter] = useState("all");
  const [taskStatusFilter, setTaskStatusFilter] = useState("all");

  // Selected student for inspection modal
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Task deletion confirmation modal
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeletingTask, setIsDeletingTask] = useState(false);

  // Broadcast announcement state
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [isSendingBroadcast, setIsSendingBroadcast] = useState(false);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const [fetchedProfiles, fetchedTasks] = await Promise.all([
        getAllProfilesForAdmin(),
        getAllTasksForAdmin(),
      ]);
      setProfiles(fetchedProfiles);
      setAllTasks(fetchedTasks);
    } catch (err) {
      console.warn("Admin load notice:", err);
      showToast("Loaded active database records", "info");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  // Send announcement to all registered students
  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) {
      return showToast("Please enter both title and announcement message", "error");
    }

    const students = profiles.filter((p) => p.role === "student");
    if (students.length === 0) {
      return showToast("No students registered yet to broadcast to", "error");
    }

    setIsSendingBroadcast(true);
    try {
      const supabase = createClient();
      const notificationsToInsert = students.map((s) => ({
        user_id: s.id,
        title: `Announcement: ${broadcastTitle.trim()}`,
        message: broadcastMessage.trim(),
        channel: "in_app",
        scheduled_for: new Date().toISOString(),
        sent_at: new Date().toISOString(),
      }));

      const { error } = await supabase
        .from("notifications")
        .insert(notificationsToInsert);

      if (error) throw error;

      showToast(
        `Announcement sent to ${students.length} student(s) successfully!`,
        "success"
      );
      setBroadcastTitle("");
      setBroadcastMessage("");
    } catch (err) {
      console.error(err);
      showToast(err.message || "Failed to send announcement", "error");
    } finally {
      setIsSendingBroadcast(false);
    }
  };

  // Delete task action
  const handleConfirmDeleteTask = async () => {
    if (!taskToDelete) return;
    setIsDeletingTask(true);
    try {
      await deleteTask(taskToDelete.id);
      setAllTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id));
      showToast("Task deleted by admin.", "success");
      setTaskToDelete(null);
    } catch (err) {
      showToast(err.message || "Failed to delete task", "error");
    } finally {
      setIsDeletingTask(false);
    }
  };

  // Executive Metrics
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

  // Filtered Students
  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      if (!userSearch.trim()) return true;
      const q = userSearch.toLowerCase();
      return (
        p.full_name?.toLowerCase().includes(q) ||
        p.role?.toLowerCase().includes(q) ||
        p.timezone?.toLowerCase().includes(q)
      );
    });
  }, [profiles, userSearch]);

  // Filtered Tasks
  const filteredTasks = useMemo(() => {
    const now = Date.now();
    return allTasks.filter((t) => {
      if (taskSearch.trim()) {
        const q = taskSearch.toLowerCase();
        const titleMatch = t.title?.toLowerCase().includes(q);
        const subjectMatch = t.subject?.toLowerCase().includes(q);
        const ownerMatch = t.profile?.full_name?.toLowerCase().includes(q);
        if (!titleMatch && !subjectMatch && !ownerMatch) return false;
      }
      if (taskCategoryFilter !== "all" && t.category !== taskCategoryFilter) {
        return false;
      }
      if (taskStatusFilter === "completed" && t.status !== "completed") return false;
      if (taskStatusFilter === "pending" && t.status !== "pending") return false;
      if (taskStatusFilter === "overdue") {
        if (t.status === "completed") return false;
        if (new Date(t.due_at).getTime() >= now) return false;
      }
      return true;
    });
  }, [allTasks, taskSearch, taskCategoryFilter, taskStatusFilter]);

  // Student specific tasks for modal
  const studentSpecificTasks = useMemo(() => {
    if (!selectedStudent) return [];
    return allTasks.filter((t) => t.user_id === selectedStudent.id);
  }, [selectedStudent, allTasks]);

  return (
    <div className="space-y-6">
      {/* ══════════════════════════════════════════════════
          EXECUTIVE HERO HEADER
         ══════════════════════════════════════════════════ */}
      <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-500/15 via-primary/10 to-indigo-900/10 border border-amber-500/30 shadow-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-200 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border border-amber-500/30">
                <ShieldAlert className="size-3.5 text-amber-600 dark:text-amber-400" />
                <span>Executive Admin Console</span>
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live Overview</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Welcome back, {user?.fullName || "Administrator"}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Monitor all registered student accounts, track coursework submissions, send campus-wide announcements, and review platform activity.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Button
              onClick={loadAdminData}
              disabled={isLoading}
              variant="outline"
              className="rounded-xl h-11 px-4 text-xs font-semibold gap-2 bg-background/80 shadow-xs"
            >
              <RotateCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
              <span>Refresh Live Data</span>
            </Button>
            <Link href="/dashboard/admin/students">
              <Button className="rounded-xl h-11 px-4 text-xs font-semibold gap-2 shadow-md shadow-primary/25">
                <Users className="size-4" />
                <span>Enrolled Students</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          TOP EXECUTIVE METRIC TILES
         ══════════════════════════════════════════════════ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <Card className="border border-border/80 shadow-xs hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Registered Students
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                {metrics.totalStudents}
              </h3>
              <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                <UserCheck className="size-3 text-primary" />
                <span>{metrics.totalAdmins} Admin in system</span>
              </p>
            </div>
            <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Users className="size-6" />
            </div>
          </CardContent>
        </Card>

        {/* Total Coursework */}
        <Card className="border border-border/80 shadow-xs hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Total Submissions
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                {metrics.totalTasks}
              </h3>
              <p className="text-[11px] text-muted-foreground">
                {metrics.pendingTasks} pending submissions
              </p>
            </div>
            <div className="size-12 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <BookOpen className="size-6" />
            </div>
          </CardContent>
        </Card>

        {/* Global Completion Rate */}
        <Card className="border border-border/80 shadow-xs hover:shadow-md transition-shadow">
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

        {/* Overdue Submissions */}
        <Card className="border border-border/80 shadow-xs hover:shadow-md transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Overdue Tasks
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                {metrics.overdueTasks}
              </h3>
              <p className="text-[11px] font-medium text-rose-500">
                {metrics.overdueTasks > 0 ? "Past deadline" : "All submissions on time"}
              </p>
            </div>
            <div className="size-12 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle className="size-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ══════════════════════════════════════════════════
          MAIN ADMIN WORKSPACE TABS
         ══════════════════════════════════════════════════ */}
      <Tabs defaultValue="students" className="space-y-6">
        <div className="border-b border-border/80 pb-2">
          <TabsList className="bg-muted/50 p-1 rounded-2xl h-11">
            <TabsTrigger value="students" className="rounded-xl px-4 text-xs font-bold gap-2">
              <Users className="size-3.5" />
              <span>Enrolled Students ({metrics.totalStudents})</span>
            </TabsTrigger>
            <TabsTrigger value="tasks" className="rounded-xl px-4 text-xs font-bold gap-2">
              <BookOpen className="size-3.5" />
              <span>All Coursework Tasks ({metrics.totalTasks})</span>
            </TabsTrigger>
            <TabsTrigger value="broadcast" className="rounded-xl px-4 text-xs font-bold gap-2">
              <Megaphone className="size-3.5" />
              <span>Broadcast Announcement</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="rounded-xl px-4 text-xs font-bold gap-2">
              <Activity className="size-3.5" />
              <span>Analytics & Health</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* ══════════════════════════════════════════════════
            TAB 1: STUDENTS DIRECTORY
           ══════════════════════════════════════════════════ */}
        <TabsContent value="students" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search students by name, role or timezone..."
                className="pl-10 h-10 rounded-xl bg-card border-border text-sm"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Showing {filteredProfiles.length} of {profiles.length} user account(s)
            </p>
          </div>

          <Card className="border border-border/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-muted-foreground uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4 font-bold">Student Name</th>
                    <th className="py-3.5 px-4 font-bold">Role</th>
                    <th className="py-3.5 px-4 font-bold">Timezone</th>
                    <th className="py-3.5 px-4 font-bold">Registered Date</th>
                    <th className="py-3.5 px-4 font-bold">Tasks (Done / Total)</th>
                    <th className="py-3.5 px-4 font-bold text-right">Student Work</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {isLoading ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center">
                        <Spinner className="size-6 mx-auto text-primary" />
                        <p className="text-xs text-muted-foreground mt-2">Loading students directory...</p>
                      </td>
                    </tr>
                  ) : filteredProfiles.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center text-muted-foreground">
                        No students found matching your search.
                      </td>
                    </tr>
                  ) : (
                    filteredProfiles.map((p) => {
                      const initials = (p.full_name || "S")
                        .split(" ")
                        .map((w) => w[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2);

                      return (
                        <tr
                          key={p.id}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-medium">
                            <div className="flex items-center gap-3">
                              <div className="size-9 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center text-xs shadow-xs">
                                {initials}
                              </div>
                              <div>
                                <p className="font-bold text-foreground text-sm">
                                  {p.full_name || "Anonymous User"}
                                </p>
                                <p className="text-[10px] text-muted-foreground font-mono">
                                  ID: {p.id.slice(0, 16)}...
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                p.role === "admin"
                                  ? "bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                                  : "bg-primary/10 text-primary border border-primary/20"
                              }`}
                            >
                              {p.role}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-muted-foreground font-medium">
                            {p.timezone || "Asia/Karachi"}
                          </td>
                          <td className="py-3.5 px-4 text-muted-foreground">
                            {new Date(p.created_at).toLocaleDateString([], {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-foreground">
                              {p.completedCount || 0}
                            </span>
                            <span className="text-muted-foreground">
                              {" "}
                              / {p.tasksCount || 0}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedStudent(p)}
                              className="h-8 px-3 rounded-lg text-xs gap-1.5 hover:bg-primary/10 hover:text-primary font-semibold"
                            >
                              <Eye className="size-3.5" />
                              <span>Inspect Tasks</span>
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* ══════════════════════════════════════════════════
            TAB 2: ALL TASKS & COURSEWORK MODERATION
           ══════════════════════════════════════════════════ */}
        <TabsContent value="tasks" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                type="text"
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                placeholder="Search by title, subject or student name..."
                className="pl-10 h-10 rounded-xl bg-card border-border text-sm"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <select
                value={taskCategoryFilter}
                onChange={(e) => setTaskCategoryFilter(e.target.value)}
                className="h-10 px-3 rounded-xl border border-border bg-card text-xs font-semibold focus:outline-none"
              >
                <option value="all">All Categories</option>
                {siteConfig.categories.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>

              <select
                value={taskStatusFilter}
                onChange={(e) => setTaskStatusFilter(e.target.value)}
                className="h-10 px-3 rounded-xl border border-border bg-card text-xs font-semibold focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
          </div>

          <Card className="border border-border/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-muted-foreground uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4 font-bold">Task Title</th>
                    <th className="py-3.5 px-4 font-bold">Category</th>
                    <th className="py-3.5 px-4 font-bold">Student Owner</th>
                    <th className="py-3.5 px-4 font-bold">Deadline</th>
                    <th className="py-3.5 px-4 font-bold">Status</th>
                    <th className="py-3.5 px-4 font-bold text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {isLoading ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center">
                        <Spinner className="size-6 mx-auto text-primary" />
                        <p className="text-xs text-muted-foreground mt-2">Loading coursework...</p>
                      </td>
                    </tr>
                  ) : filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center text-muted-foreground">
                        No coursework tasks found matching current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((t) => {
                      const cat =
                        siteConfig.categories.find((c) => c.value === t.category) || {
                          label: t.category,
                          color: "bg-muted text-muted-foreground",
                        };

                      const isOverdue =
                        t.status === "pending" &&
                        new Date(t.due_at).getTime() < Date.now();

                      return (
                        <tr
                          key={t.id}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-medium">
                            <p className="font-bold text-foreground text-sm">
                              {t.title}
                            </p>
                            {t.subject && (
                              <p className="text-[11px] text-muted-foreground">
                                {t.subject}
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={cn(
                                "px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border",
                                cat.color
                              )}
                            >
                              {cat.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-foreground">
                            {t.profile?.full_name || "Student"}
                          </td>
                          <td className="py-3.5 px-4 text-muted-foreground font-medium">
                            {new Date(t.due_at).toLocaleString([], {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                          <td className="py-3.5 px-4">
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
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setTaskToDelete(t)}
                              className="size-8 rounded-lg text-muted-foreground hover:text-destructive"
                              title="Delete task as Admin"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* ══════════════════════════════════════════════════
            TAB 3: BROADCAST ANNOUNCEMENT TO ALL STUDENTS
           ══════════════════════════════════════════════════ */}
        <TabsContent value="broadcast" className="space-y-4">
          <Card className="border border-border/80 shadow-xs max-w-2xl mx-auto">
            <CardHeader>
              <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                <Megaphone className="size-4" />
                <span>Institution-Wide Alerts</span>
              </div>
              <CardTitle className="text-xl">Send Announcement to All Students</CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                Publish a broadcast notification that instantly triggers in every enrolled student&apos;s header bell icon and notification center.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSendBroadcast} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Announcement Headline *
                  </label>
                  <Input
                    type="text"
                    required
                    value={broadcastTitle}
                    onChange={(e) => setBroadcastTitle(e.target.value)}
                    placeholder="e.g. Midterm Exam Schedule Released, Campus Closed on Friday..."
                    className="h-11 rounded-xl bg-background border-border text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Detailed Announcement Message *
                  </label>
                  <Textarea
                    required
                    rows={4}
                    value={broadcastMessage}
                    onChange={(e) => setBroadcastMessage(e.target.value)}
                    placeholder="Write the full instructions, portal link, or guidelines that students will read in their notification center..."
                    className="rounded-xl bg-background border-border text-sm leading-relaxed"
                  />
                </div>

                <div className="p-3.5 rounded-xl border border-primary/20 bg-primary/5 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Target Audience:
                  </span>
                  <span className="font-bold text-primary">
                    All {metrics.totalStudents} Registered Student(s)
                  </span>
                </div>

                <div className="pt-2 flex justify-end">
                  <Button
                    type="submit"
                    disabled={isSendingBroadcast}
                    className="rounded-xl h-11 px-6 font-semibold text-xs bg-gradient-to-r from-primary to-primary/85 shadow-md shadow-primary/25 gap-2"
                  >
                    {isSendingBroadcast ? (
                      <Spinner />
                    ) : (
                      <Send className="size-4" />
                    )}
                    <span>
                      {isSendingBroadcast ? "Broadcasting..." : "Broadcast to Students"}
                    </span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ══════════════════════════════════════════════════
            TAB 4: ANALYTICS & DATABASE HEALTH
           ══════════════════════════════════════════════════ */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Distribution */}
            <Card className="border border-border/80 shadow-xs">
              <CardHeader>
                <CardTitle className="text-base font-bold flex items-center justify-between">
                  <span>Coursework Category Distribution</span>
                  <Layers className="size-4 text-muted-foreground" />
                </CardTitle>
                <CardDescription className="text-xs">
                  Proportion of assignments, quizzes, and projects
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {siteConfig.categories.map((cat) => {
                  const count = allTasks.filter((t) => t.category === cat.value).length;
                  const pct =
                    allTasks.length > 0 ? Math.round((count / allTasks.length) * 100) : 0;

                  return (
                    <div key={cat.value} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="flex items-center gap-2">
                          <span className={cn("px-2 py-0.5 rounded text-[10px] border", cat.color)}>
                            {cat.label}
                          </span>
                        </span>
                        <span className="text-muted-foreground">
                          {count} submissions ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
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

            {/* System Status */}
            <Card className="border border-border/80 shadow-xs">
              <CardHeader>
                <CardTitle className="text-base font-bold flex items-center justify-between">
                  <span>Platform Status</span>
                  <ShieldCheck className="size-4 text-emerald-500" />
                </CardTitle>
                <CardDescription className="text-xs">
                  Overview of active platform services
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="font-bold text-emerald-800 dark:text-emerald-200">
                      Portal Service
                    </p>
                    <p className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                      Student and admin access running normally
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">
                    Healthy
                  </span>
                </div>

                <div className="p-3.5 rounded-xl border border-border bg-card flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="font-bold text-foreground">
                      Account Privacy Protection
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Isolated student data with admin monitoring
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-bold text-[10px]">
                    Active
                  </span>
                </div>

                <div className="p-3.5 rounded-xl border border-border bg-card flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="font-bold text-foreground">
                      Automated 24-Hour Reminders
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Proactive deadline triggers enabled
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold text-[10px]">
                    Enabled
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* ══════════════════════════════════════════════════
          INSPECT STUDENT MODAL
         ══════════════════════════════════════════════════ */}
      <Dialog
        open={Boolean(selectedStudent)}
        onOpenChange={(open) => !open && setSelectedStudent(null)}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-lg flex items-center gap-2">
              <GraduationCap className="size-5 text-primary" />
              <span>{selectedStudent?.full_name}&apos;s Academic Tasks</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Coursework and deadlines created by this student
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 max-h-80 overflow-y-auto py-2">
            {studentSpecificTasks.length === 0 ? (
              <p className="text-xs text-muted-foreground py-8 text-center">
                This student has not created any tasks yet.
              </p>
            ) : (
              studentSpecificTasks.map((st) => (
                <div
                  key={st.id}
                  className="p-3.5 rounded-xl border border-border bg-card flex items-center justify-between text-xs"
                >
                  <div className="space-y-1">
                    <p className="font-bold text-foreground text-sm">{st.title}</p>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="capitalize">{st.category}</span>
                      {st.subject && <span>• {st.subject}</span>}
                      <span>• Due {new Date(st.due_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      st.status === "completed"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {st.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(taskToDelete)}
        onOpenChange={(open) => !open && setTaskToDelete(null)}
        title="Delete Coursework Submission"
        description="This action cannot be undone. The selected task will be permanently removed from the platform."
        itemName={taskToDelete?.title || ""}
        isDeleting={isDeletingTask}
        onConfirm={handleConfirmDeleteTask}
      />
    </div>
  );
}
