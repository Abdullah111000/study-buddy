"use client";

import Link from "next/link";
import { useTasks } from "@/hooks/useTasks";
import TaskCard from "@/components/tasks/TaskCard";
import TaskFilters from "@/components/tasks/TaskFilters";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/context/Auth";
import AdminTaskRestriction from "@/components/admin/AdminTaskRestriction";
import {
  Plus,
  ListTodo,
  FileText,
  RotateCw,
} from "lucide-react";

export default function TasksPage() {
  const { isAdmin } = useAuthContext();
  const {
    filteredTasks,
    searchQuery,
    setSearchQuery,
    filterCategory,
    setFilterCategory,
    filterStatus,
    setFilterStatus,
    stats,
    isLoadingTasks,
    refreshTasks,
    toggleTaskComplete,
    deleteTask,
  } = useTasks();

  if (isAdmin) {
    return <AdminTaskRestriction />;
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
            <ListTodo className="size-7 text-primary" />
            <span>Academic Tasks</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Manage your assignments, quizzes, proposals, and project milestones
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={refreshTasks}
            disabled={isLoadingTasks}
            className="rounded-xl h-10 px-3 text-xs gap-1.5"
          >
            <RotateCw
              className={`size-3.5 ${isLoadingTasks ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </Button>

          <Link href="/dashboard/tasks/new">
            <Button className="rounded-xl h-10 px-4 text-xs font-semibold gap-1.5 shadow-md shadow-primary/25">
              <Plus className="size-4" />
              <span>Add New Task</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl border border-border/80 bg-card shadow-xs">
        <TaskFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filterCategory={filterCategory}
          setFilterCategory={setFilterCategory}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          stats={stats}
        />
      </div>

      {/* Task List / Grid */}
      {isLoadingTasks ? (
        <div className="py-20 text-center space-y-3">
          <div className="size-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-muted-foreground font-medium">
            Loading your tasks...
          </p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="p-12 text-center rounded-3xl border border-dashed border-border bg-card space-y-3">
          <div className="size-12 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
            <FileText className="size-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-foreground">
              No tasks found
            </h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              {searchQuery || filterCategory !== "all" || filterStatus !== "all"
                ? "No tasks matched your active filter or search criteria."
                : "You haven't added any academic tasks yet. Create one now to start tracking deadlines!"}
            </p>
          </div>
          <div className="pt-2">
            {searchQuery || filterCategory !== "all" || filterStatus !== "all" ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setFilterCategory("all");
                  setFilterStatus("all");
                }}
                className="rounded-xl text-xs"
              >
                Clear Filters
              </Button>
            ) : (
              <Link href="/dashboard/tasks/new">
                <Button size="sm" className="rounded-xl gap-1 text-xs font-semibold">
                  <Plus className="size-3.5" />
                  <span>Create First Task</span>
                </Button>
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={toggleTaskComplete}
              onDelete={deleteTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}
