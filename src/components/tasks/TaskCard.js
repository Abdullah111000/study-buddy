"use client";

import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  AlertCircle,
  Edit2,
  Trash2,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function TaskCard({
  task,
  onToggleComplete,
  onDelete,
}) {
  const cat =
    siteConfig.categories.find((c) => c.value === task.category) || {
      label: task.category,
      color: "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
    };

  const isCompleted = task.status === "completed";
  const now = Date.now();
  const dueTime = new Date(task.due_at).getTime();
  const diff = dueTime - now;
  const isOverdue = !isCompleted && diff < 0;
  const isDueSoon = !isCompleted && diff >= 0 && diff <= 24 * 60 * 60 * 1000;

  const dueLabel = (() => {
    if (isCompleted) return "Completed";
    if (isOverdue) return "Overdue";
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 24) return `Due in ${hours === 0 ? "<1" : hours}h`;
    const days = Math.floor(hours / 24);
    if (days === 1) return "Due tomorrow";
    return `Due in ${days} days`;
  })();

  const dueBadgeColor = (() => {
    if (isCompleted)
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
    if (isOverdue)
      return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30 animate-pulse";
    if (isDueSoon)
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30";
    return "bg-muted text-muted-foreground border-border";
  })();

  return (
    <Card
      className={cn(
        "group border transition-all duration-200 hover:shadow-md",
        isCompleted
          ? "opacity-75 bg-muted/20 border-border/50"
          : isOverdue
          ? "border-rose-500/40 bg-rose-500/5 shadow-xs"
          : isDueSoon
          ? "border-amber-500/40 bg-amber-500/5 shadow-xs"
          : "border-border/80 bg-card"
      )}
    >
      <CardContent className="p-4 sm:p-5 flex flex-col justify-between h-full gap-4">
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                "px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border",
                cat.color
              )}
            >
              {cat.label}
            </span>
            {task.subject && (
              <span className="text-xs font-medium text-muted-foreground bg-muted/80 px-2.5 py-0.5 rounded-md">
                {task.subject}
              </span>
            )}
          </div>

          <div
            className={cn(
              "px-2.5 py-0.5 rounded-full text-[11px] font-semibold border flex items-center gap-1 shrink-0",
              dueBadgeColor
            )}
          >
            {isOverdue ? (
              <AlertCircle className="size-3" />
            ) : isDueSoon ? (
              <Clock className="size-3" />
            ) : (
              <Calendar className="size-3" />
            )}
            <span>{dueLabel}</span>
          </div>
        </div>

        {/* Title and Description */}
        <div className="space-y-1.5">
          <div className="flex items-start gap-2.5">
            <button
              onClick={() => onToggleComplete(task.id, task.status)}
              className="mt-0.5 text-muted-foreground hover:text-emerald-500 transition-colors shrink-0"
              title={isCompleted ? "Mark pending" : "Mark completed"}
            >
              {isCompleted ? (
                <CheckCircle2 className="size-5 text-emerald-500 fill-emerald-500/20" />
              ) : (
                <Circle className="size-5" />
              )}
            </button>
            <h4
              className={cn(
                "text-base font-bold leading-snug tracking-tight text-foreground",
                isCompleted && "line-through text-muted-foreground"
              )}
            >
              {task.title}
            </h4>
          </div>

          {task.description && (
            <p className="text-xs text-muted-foreground leading-relaxed pl-7 line-clamp-2">
              {task.description}
            </p>
          )}
        </div>

        {/* Footer Row: Due Date and Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-border/60 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Calendar className="size-3.5" />
            <span>{new Date(task.due_at).toLocaleDateString([], {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}</span>
          </div>

          <div className="flex items-center gap-1">
            <Link href={`/dashboard/tasks/${task.id}/edit`}>
              <Button
                variant="ghost"
                size="icon"
                className="size-7 rounded-lg text-muted-foreground hover:text-foreground"
                title="Edit task"
              >
                <Edit2 className="size-3.5" />
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(task.id)}
              className="size-7 rounded-lg text-muted-foreground hover:text-destructive"
              title="Delete task"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
