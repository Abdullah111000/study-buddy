"use client";

import Link from "next/link";
import { useTasks } from "@/hooks/useTasks";
import TaskForm from "@/components/tasks/TaskForm";
import { useAuthContext } from "@/context/Auth";
import AdminTaskRestriction from "@/components/admin/AdminTaskRestriction";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, PlusCircle } from "lucide-react";

export default function NewTaskPage() {
  const { isAdmin } = useAuthContext();
  const { createTask } = useTasks();

  if (isAdmin) {
    return <AdminTaskRestriction />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/tasks"
          className="size-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <PlusCircle className="size-6 text-primary" />
            <span>Create Academic Task</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            Add a new assignment, quiz, project or proposal with due date
          </p>
        </div>
      </div>

      <Card className="border border-border/80 shadow-md">
        <CardContent className="p-6">
          <TaskForm onSubmit={createTask} />
        </CardContent>
      </Card>
    </div>
  );
}
