"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAuthContext } from "@/context/Auth";
import { getAllTasksForAdmin, deleteTask } from "@/services/tasks";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { showToast } from "@/lib/global";
import ConfirmDeleteDialog from "@/components/admin/ConfirmDeleteDialog";
import {
  BookOpen,
  Search,
  Filter,
  Trash2,
  ArrowLeft,
  RotateCw,
  Clock,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export default function AdminCourseworkPage() {
  const { isAdmin } = useAuthContext();
  const [allTasks, setAllTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Delete confirmation modal
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadTasks = async () => {
    setIsLoading(true);
    try {
      const data = await getAllTasksForAdmin();
      setAllTasks(data);
    } catch (err) {
      console.warn("Failed to load tasks:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      await deleteTask(taskToDelete.id);
      setAllTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id));
      showToast("Coursework task removed by admin.", "success");
      setTaskToDelete(null);
    } catch (err) {
      showToast(err.message || "Failed to delete task", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredTasks = useMemo(() => {
    const now = Date.now();
    return allTasks.filter((t) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const titleMatch = t.title?.toLowerCase().includes(q);
        const subjectMatch = t.subject?.toLowerCase().includes(q);
        const ownerMatch = t.profile?.full_name?.toLowerCase().includes(q);
        if (!titleMatch && !subjectMatch && !ownerMatch) return false;
      }
      if (categoryFilter !== "all" && t.category !== categoryFilter) {
        return false;
      }
      if (statusFilter === "completed" && t.status !== "completed") return false;
      if (statusFilter === "pending" && t.status !== "pending") return false;
      if (statusFilter === "overdue") {
        if (t.status === "completed") return false;
        if (new Date(t.due_at).getTime() >= now) return false;
      }
      return true;
    });
  }, [allTasks, search, categoryFilter, statusFilter]);

  const stats = useMemo(() => {
    const now = Date.now();
    const total = allTasks.length;
    const completed = allTasks.filter((t) => t.status === "completed").length;
    const pending = allTasks.filter((t) => t.status === "pending").length;
    const overdue = allTasks.filter(
      (t) => t.status === "pending" && new Date(t.due_at).getTime() < now
    ).length;
    return { total, completed, pending, overdue };
  }, [allTasks]);

  if (!isAdmin) {
    return (
      <div className="py-20 text-center space-y-3">
        <ShieldAlert className="size-12 mx-auto text-amber-500" />
        <h2 className="text-xl font-bold">Admin Privileges Required</h2>
        <p className="text-xs text-muted-foreground">This page is for administrators only.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="size-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
              <BookOpen className="size-7 text-primary" />
              <span>Institutional Coursework & Tasks</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Monitor, filter and moderate all assignments, quizzes, and project proposals
            </p>
          </div>
        </div>

        <Button
          onClick={loadTasks}
          disabled={isLoading}
          variant="outline"
          className="rounded-xl h-10 px-4 text-xs font-semibold gap-1.5"
        >
          <RotateCw className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>Refresh Tasks</span>
        </Button>
      </div>

      {/* 4 Mini Stat Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl border border-border bg-card flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase">Total Tasks</p>
            <h4 className="text-xl font-extrabold">{stats.total}</h4>
          </div>
          <BookOpen className="size-5 text-primary" />
        </div>
        <div className="p-3.5 rounded-2xl border border-border bg-card flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase">Pending</p>
            <h4 className="text-xl font-extrabold">{stats.pending}</h4>
          </div>
          <Clock className="size-5 text-amber-500" />
        </div>
        <div className="p-3.5 rounded-2xl border border-border bg-card flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase">Completed</p>
            <h4 className="text-xl font-extrabold">{stats.completed}</h4>
          </div>
          <CheckCircle2 className="size-5 text-emerald-500" />
        </div>
        <div className="p-3.5 rounded-2xl border border-border bg-card flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase">Overdue</p>
            <h4 className="text-xl font-extrabold text-rose-500">{stats.overdue}</h4>
          </div>
          <AlertTriangle className="size-5 text-rose-500" />
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between p-4 rounded-2xl border border-border/80 bg-card shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by task title, subject, or student name..."
            className="pl-10 h-10 rounded-xl bg-background border-border text-sm"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 px-3 rounded-xl border border-border bg-background text-xs font-semibold focus:outline-none"
          >
            <option value="all">All Categories</option>
            {siteConfig.categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 rounded-xl border border-border bg-background text-xs font-semibold focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
      </div>

      {/* Tasks Table */}
      <Card className="border border-border/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4 font-bold">Task Title</th>
                <th className="py-3.5 px-4 font-bold">Category</th>
                <th className="py-3.5 px-4 font-bold">Student Owner</th>
                <th className="py-3.5 px-4 font-bold">Submission Deadline</th>
                <th className="py-3.5 px-4 font-bold">Status</th>
                <th className="py-3.5 px-4 font-bold text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <Spinner className="size-6 mx-auto text-primary" />
                    <p className="text-xs text-muted-foreground mt-2">Loading coursework tasks...</p>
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

      <ConfirmDeleteDialog
        open={Boolean(taskToDelete)}
        onOpenChange={(open) => !open && setTaskToDelete(null)}
        title="Delete Coursework Submission"
        description="This action cannot be undone. The student's task will be permanently removed."
        itemName={taskToDelete?.title || ""}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
