"use client";

import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Clock, AlertTriangle, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const cardTypes = {
  total: {
    label: "Total Tasks",
    icon: BookOpen,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
  },
  due_soon: {
    label: "Due Soon (<24h)",
    icon: Clock,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
  },
  overdue: {
    label: "Overdue",
    icon: AlertTriangle,
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20",
  },
};

export default function SummaryCard({
  type = "total",
  count = 0,
  subtext = "",
  isActive = false,
  onClick,
}) {
  const config = cardTypes[type] || cardTypes.total;
  const Icon = config.icon;

  return (
    <Card
      onClick={onClick}
      className={cn(
        "cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md border",
        config.border,
        isActive ? "ring-2 ring-primary ring-offset-2 bg-primary/5" : "bg-card"
      )}
    >
      <CardContent className="p-5 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {config.label}
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {count}
            </h3>
          </div>
          {subtext && (
            <p className="text-[11px] text-muted-foreground">{subtext}</p>
          )}
        </div>
        <div
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-xs",
            config.bg,
            config.color
          )}
        >
          <Icon className="size-6" />
        </div>
      </CardContent>
    </Card>
  );
}
