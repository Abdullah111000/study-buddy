"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { showToast, toLocalDateTimeInput } from "@/lib/global";
import {
  BookOpen,
  Clock,
  Layers,
  FileText,
  Tag,
  Check,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function TaskForm({
  initialValues = {},
  onSubmit,
  isEditing = false,
}) {
  const router = useRouter();

  // Local current date-time so all past dates (and earlier times today) are disabled
  const minDateTime = useMemo(() => {
    const now = new Date();
    now.setSeconds(0, 0);
    return toLocalDateTimeInput(now);
  }, []);

  // Format existing due_at in local timezone (avoids UTC offset shift)
  const defaultDueDate = initialValues.due_at
    ? toLocalDateTimeInput(initialValues.due_at)
    : "";

  const [form, setForm] = useState({
    title: initialValues.title || "",
    category: initialValues.category || "assignment",
    subject: initialValues.subject || "",
    description: initialValues.description || "",
    dueAt: defaultDueDate,
  });

  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const titleError = !form.title.trim() ? "Please enter a task title." : "";

  const dueDateError = (() => {
    if (!form.dueAt) {
      return "Please select a submission deadline (date & time).";
    }
    const selected = new Date(form.dueAt);
    if (Number.isNaN(selected.getTime())) {
      return "Please enter a valid date and time.";
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    if (selected.getTime() < startOfToday.getTime()) {
      return "Past dates are disabled. Please select today or a future date.";
    }

    const now = new Date();
    now.setSeconds(0, 0);
    if (selected.getTime() < now.getTime()) {
      return "Please select the current time or a future deadline.";
    }
    return "";
  })();

  const showTitleError = (touched.title || submitted) && Boolean(titleError);
  const showDueError = (touched.dueAt || submitted) && Boolean(dueDateError);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);

    if (titleError) return showToast(titleError, "error");
    if (dueDateError) return showToast(dueDateError, "error");

    setIsSubmitting(true);
    try {
      const dueTimestamp = new Date(form.dueAt).toISOString();
      await onSubmit({
        ...form,
        dueAt: dueTimestamp,
        due_at: dueTimestamp,
      });

      router.push("/dashboard/tasks");
    } catch (err) {
      console.error(err);
      showToast(err.message || "Failed to save task", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Title */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <FileText className="size-3.5 text-primary" />
          <span>Task Title *</span>
        </label>
        <Input
          type="text"
          name="title"
          aria-invalid={showTitleError}
          value={form.title}
          onChange={handleChange}
          onBlur={() => setTouched((t) => ({ ...t, title: true }))}
          placeholder="e.g. Midterm Project Proposal, Calculus Quiz 2, Database Lab 4"
          className={cn(
            "h-11 rounded-xl bg-background text-sm",
            showTitleError
              ? "border-rose-500 focus-visible:ring-rose-500/30"
              : "border-border"
          )}
        />
        {showTitleError && (
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
            <AlertCircle className="size-3.5 shrink-0" />
            <span>{titleError}</span>
          </p>
        )}
      </div>

      {/* Category Selection */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Layers className="size-3.5 text-primary" />
          <span>Academic Category *</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {siteConfig.categories.map((cat) => {
            const isSelected = form.category === cat.value;
            return (
              <button
                type="button"
                key={cat.value}
                onClick={() => setForm((prev) => ({ ...prev, category: cat.value }))}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all ${
                  isSelected
                    ? cat.color + " font-bold shadow-xs ring-2 ring-primary/30"
                    : "border-border bg-card text-muted-foreground hover:bg-muted"
                }`}
              >
                {isSelected && <Check className="size-3.5" />}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subject / Course */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Tag className="size-3.5 text-primary" />
          <span>Subject / Course Name</span>
        </label>
        <Input
          type="text"
          name="subject"
          value={form.subject}
          onChange={handleChange}
          placeholder="e.g. CS-301 Algorithms, Physics 102, Web Engineering"
          className="h-11 rounded-xl bg-background border-border text-sm"
        />
      </div>

      {/* Due Date & Time Picker */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Clock className="size-3.5 text-primary" />
            <span>Submission Deadline (Date & Time) *</span>
          </label>
          <span className="text-[11px] text-muted-foreground">
            Only today and future dates can be selected
          </span>
        </div>
        <div className="relative">
          <Input
            type="datetime-local"
            name="dueAt"
            min={minDateTime}
            aria-invalid={showDueError}
            value={form.dueAt}
            onChange={handleChange}
            onBlur={() => setTouched((t) => ({ ...t, dueAt: true }))}
            className={cn(
              "h-11 rounded-xl bg-background text-sm",
              showDueError
                ? "border-rose-500 focus-visible:ring-rose-500/30"
                : "border-border"
            )}
          />
        </div>
        {showDueError ? (
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
            <AlertCircle className="size-3.5 shrink-0" />
            <span>{dueDateError}</span>
          </p>
        ) : (
          <p className="text-[11px] text-muted-foreground">
            A 24-hour reminder is automatically scheduled before this deadline.
          </p>
        )}
      </div>

      {/* Description */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <BookOpen className="size-3.5 text-primary" />
          <span>Detailed Instructions / Description (Optional)</span>
        </label>
        <Textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={4}
          placeholder="Enter submission requirements, rubrics, chapter numbers, portal link, or key reminders..."
          className="rounded-xl bg-background border-border text-sm leading-relaxed"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/80">
        <Link href="/dashboard/tasks">
          <Button
            type="button"
            variant="outline"
            className="rounded-xl h-11 px-5 text-xs font-semibold"
          >
            Cancel
          </Button>
        </Link>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl h-11 px-6 font-semibold text-xs bg-gradient-to-r from-primary to-primary/85 shadow-md shadow-primary/25 gap-2"
        >
          {isSubmitting ? <Spinner /> : <Check className="size-4" />}
          <span>{isEditing ? "Update Task" : "Save Task & Set Reminder"}</span>
        </Button>
      </div>
    </form>
  );
}
