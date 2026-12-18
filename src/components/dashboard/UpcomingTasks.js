"use client";

import Link from "next/link";
import { useTasks } from "@/hooks/useTasks";
import { siteConfig } from "@/config/site";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Clock,
  CheckCircle2,
  Circle,
  Plus,
  ArrowRight,
  BookOpen,
  AlertCircle,
  Edit2,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function UpcomingTasks({ limit = 5 }) {
  const { tasks, toggleTaskComplete, deleteTask } = useTasks();

  // Filter pending tasks sorted by due_at
  const upcomingList = tasks
    .filter((t) => t.status === "pending")
    .sort((a, b) => new Date(a.due_at) - new Date(b.due_at))
    .slice(0, limit);

  const getCategoryInfo = (category) => {
    return (
      siteConfig.categories.find((c) => c.value === category) || {
        label: category,
        color: "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
      }
    );
  };

  const getDueStatus = (dueAt) => {
    const now = Date.now();
    const dueTime = new Date(dueAt).getTime();
    const diff = dueTime - now;

    if (diff < 0) {
      return {
        label: "Overdue",
        color: "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/30",
        icon: AlertCircle,
      };
    }
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 24) {
      return {
        label: `Due in ${hours === 0 ? "<1" : hours}h`,
        color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/30",
        icon: Clock,
      };
    }
    const days = Math.floor(hours / 24);
    if (days === 1) {
      return {
        label: "Due tomorrow",
        color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/30",
        icon: Calendar,
      };
    }
    return {
      label: `Due in ${days} days`,
      color: "text-muted-foreground bg-muted border-border",
      icon: Calendar,
    };
  };

  return (
    <Card className="border border-border/80 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <div>
          <CardTitle className="text-lg font-bold">Upcoming Deadlines</CardTitle>
          <CardDescription className="text-xs">
            Tasks sorted by closest submission due date
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/dashboard/tasks/new">
            <Button size="sm" className="rounded-xl gap-1.5 h-8 text-xs">
              <Plus className="size-3.5" />
              <span>Add Task</span>
            </Button>
          </Link>
          <Link href="/dashboard/tasks">
            <Button variant="ghost" size="sm" className="rounded-xl gap-1 h-8 text-xs text-muted-foreground">
              <span>View All</span>
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {upcomingList.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <div className="size-12 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
              <CheckCircle2 className="size-6 text-emerald-500" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">
                All caught up!
              </p>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                You have no pending deadlines right now. Enjoy your free time or add a new task to stay ahead.
              </p>
            </div>
            <Link href="/dashboard/tasks/new">
              <Button size="sm" variant="outline" className="rounded-xl gap-1 text-xs">
                <Plus className="size-3.5" />
                <span>Add an assignment or quiz</span>
              </Button>
            </Link>
          </div>
        ) : (
          upcomingList.map((task) => {
            const cat = getCategoryInfo(task.category);
            const status = getDueStatus(task.due_at);
            const StatusIcon = status.icon;

            return (
              <div
                key={task.id}
                className="group flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl border border-border/70 bg-card hover:bg-muted/40 transition-all gap-3"
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTaskComplete(task.id, task.status)}
                    className="mt-0.5 text-muted-foreground hover:text-emerald-500 transition-colors"
                    title="Mark as complete"
                  >
                    <Circle className="size-5" />
                  </button>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {task.title}
                      </span>
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider border",
                          cat.color
                        )}
                      >
                        {cat.label}
                      </span>
                      {task.subject && (
                        <span className="text-[11px] font-medium text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md">
                          {task.subject}
                        </span>
                      )}
                    </div>
                    {task.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 pl-8 sm:pl-0">
                  <div
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border",
                      status.color
                    )}
                  >
                    <StatusIcon className="size-3.5" />
                    <span>{status.label}</span>
                  </div>

                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <Link href={`/dashboard/tasks/${task.id}/edit`}>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 rounded-lg text-muted-foreground hover:text-foreground"
                      >
                        <Edit2 className="size-3.5" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteTask(task.id)}
                      className="size-7 rounded-lg text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
