"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/context/Auth";
import AdminTaskRestriction from "@/components/admin/AdminTaskRestriction";
import { useTasks } from "@/hooks/useTasks";
import { getTaskById } from "@/services/tasks";
import TaskForm from "@/components/tasks/TaskForm";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Edit3, AlertCircle } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";

export default function EditTaskPage({ params }) {
  // In Next.js 15/16 App Router, params can be a Promise
  const resolvedParams = typeof params?.then === "function" ? use(params) : params;
  const taskId = resolvedParams?.id;

  const { isAdmin } = useAuthContext();
  const { updateTask } = useTasks();
  const [task, setTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isAdmin) return;
    async function fetchTask() {
      if (!taskId) return;
      try {
        const data = await getTaskById(taskId);
        setTask(data);
      } catch (err) {
        console.error(err);
        setError("Could not find or load task.");
      } finally {
        setIsLoading(false);
      }
    }
    fetchTask();
  }, [taskId, isAdmin]);

  if (isAdmin) {
    return <AdminTaskRestriction />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/tasks"
          className="size-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <Edit3 className="size-6 text-primary" />
            <span>Edit Task</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            Update deadline, category, or assignment details
          </p>
        </div>
      </div>

      <Card className="border border-border/80 shadow-md">
        <CardContent className="p-6">
          {isLoading ? (
            <div className="py-16 text-center space-y-3">
              <Spinner className="size-8 mx-auto text-primary" />
              <p className="text-xs text-muted-foreground">Loading task details...</p>
            </div>
          ) : error || !task ? (
            <div className="py-12 text-center space-y-3">
              <AlertCircle className="size-8 mx-auto text-rose-500" />
              <p className="text-sm font-semibold">{error || "Task not found"}</p>
              <Link href="/dashboard/tasks">
                <Button size="sm" variant="outline" className="rounded-xl text-xs">
                  Back to Tasks
                </Button>
              </Link>
            </div>
          ) : (
            <TaskForm
              initialValues={task}
              isEditing={true}
              onSubmit={(values) => updateTask(taskId, values)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
