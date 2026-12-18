"use client";

import { Input } from "@/components/ui/input";
import { siteConfig } from "@/config/site";
import { Search, Filter, X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function TaskFilters({
  searchQuery,
  setSearchQuery,
  filterCategory,
  setFilterCategory,
  filterStatus,
  setFilterStatus,
  stats,
}) {
  const statusOptions = [
    { value: "all", label: "All Tasks", count: stats.total },
    { value: "pending", label: "Pending", count: stats.pending },
    { value: "due_soon", label: "Due Soon (<24h)", count: stats.dueSoon },
    { value: "overdue", label: "Overdue", count: stats.overdue },
    { value: "completed", label: "Completed", count: stats.completed },
  ];

  return (
    <div className="space-y-4">
      {/* Top Search & Reset Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, subject, or keywords..."
            className="pl-10 h-10 rounded-xl bg-background border-border"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {statusOptions.map((opt) => {
            const isActive = filterStatus === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => setFilterStatus(opt.value)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border flex items-center gap-1.5",
                  isActive
                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                    : "bg-card text-muted-foreground border-border hover:bg-muted"
                )}
              >
                <span>{opt.label}</span>
                <span
                  className={cn(
                    "text-[10px] px-1.5 py-0.2 rounded-full",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {opt.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Pills Row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
        <span className="font-semibold text-muted-foreground flex items-center gap-1 shrink-0 mr-1">
          <Filter className="size-3" />
          <span>Category:</span>
        </span>

        <button
          onClick={() => setFilterCategory("all")}
          className={cn(
            "px-2.5 py-1 rounded-lg font-medium transition-colors shrink-0",
            filterCategory === "all"
              ? "bg-foreground text-background font-bold"
              : "text-muted-foreground hover:bg-muted"
          )}
        >
          All
        </button>

        {siteConfig.categories.map((cat) => {
          const isSelected = filterCategory === cat.value;
          return (
            <button
              key={cat.value}
              onClick={() => setFilterCategory(cat.value)}
              className={cn(
                "px-2.5 py-1 rounded-lg font-medium transition-all shrink-0 border",
                isSelected
                  ? cat.color + " font-bold shadow-xs"
                  : "border-transparent text-muted-foreground hover:bg-muted"
              )}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
