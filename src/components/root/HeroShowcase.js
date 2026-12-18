"use client";

import { useState } from "react";
import {
  FileText,
  HelpCircle,
  Briefcase,
  Bookmark,
  Bell,
  CalendarCheck,
  CheckCircle2,
  Clock,
  GraduationCap,
  ShieldCheck,
  Globe,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";

const categoryPreviews = [
  {
    id: "assignment",
    label: "Assignments",
    icon: FileText,
    badge: "Coursework",
    accent: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
    heading: "Keep every submission organized by course",
    summary:
      "Log titles, course codes, rubrics, and submission instructions in one structured record with automatic status tracking.",
    capabilities: [
      { label: "Deadline validation", detail: "Today and future dates only" },
      { label: "Advance alert", detail: "Reminder 24 hours before due time" },
      { label: "Progress status", detail: "Pending, Due Soon, Overdue, Completed" },
    ],
  },
  {
    id: "quiz",
    label: "Quizzes",
    icon: HelpCircle,
    badge: "Assessment",
    accent: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    heading: "Never walk into a quiz unprepared",
    summary:
      "Schedule upcoming quizzes with exact date and time in your local timezone and receive an early reminder to revise.",
    capabilities: [
      { label: "Timezone accurate", detail: "Displayed in your preferred zone" },
      { label: "Advance alert", detail: "In-app notification 24 hours prior" },
      { label: "Quick filtering", detail: "Isolate all upcoming quizzes instantly" },
    ],
  },
  {
    id: "project",
    label: "Projects",
    icon: Briefcase,
    badge: "Milestone",
    accent: "text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/20",
    heading: "Break semester projects into clear milestones",
    summary:
      "Track drafts, lab deliverables, and final presentations alongside detailed notes so long-term work stays visible.",
    capabilities: [
      { label: "Detailed briefs", detail: "Store instructions and portal notes" },
      { label: "Completion rate", detail: "Measured automatically on dashboard" },
      { label: "Category view", detail: "Compare progress across coursework types" },
    ],
  },
  {
    id: "proposal",
    label: "Proposals",
    icon: Bookmark,
    badge: "Research",
    accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    heading: "Stay ahead of proposal review deadlines",
    summary:
      "Plan research outlines and approval dates with advance alerts so you always have time to review before submitting.",
    capabilities: [
      { label: "Clear scheduling", detail: "Date and time down to the minute" },
      { label: "Advance alert", detail: "Flagged under Due Soon inside 24h" },
      { label: "One-click update", detail: "Mark submitted the moment you finish" },
    ],
  },
];

const timelineSteps = [
  {
    icon: CalendarCheck,
    title: "Add a deadline",
    desc: "Pick category, subject, and an upcoming due date.",
  },
  {
    icon: Bell,
    title: "24-hour alert",
    desc: "In-app reminder triggers automatically before submission.",
  },
  {
    icon: CheckCircle2,
    title: "Mark completed",
    desc: "Track finished work and keep your completion rate updated.",
  },
];

export default function HeroShowcase() {
  const [activeId, setActiveId] = useState(categoryPreviews[0].id);
  const active =
    categoryPreviews.find((item) => item.id === activeId) ||
    categoryPreviews[0];
  const ActiveIcon = active.icon;

  return (
    <div className="mt-20 max-w-5xl mx-auto">
      <div className="rounded-3xl border border-border/80 bg-card/80 backdrop-blur-sm shadow-xl shadow-primary/5 p-5 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Interactive Category Workflow */}
          <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-border bg-background/70 p-6 space-y-6">
            <div className="space-y-4">
              {/* Category Selector Tabs */}
              <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-muted/60 border border-border/60 w-fit">
                {categoryPreviews.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id === active.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                        isActive
                          ? "bg-background text-foreground shadow-xs border border-border/80"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="size-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Category Content */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex size-10 items-center justify-center rounded-xl border",
                      active.accent
                    )}
                  >
                    <ActiveIcon className="size-5" />
                  </div>
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border",
                      active.accent
                    )}
                  >
                    {active.badge}
                  </span>
                </div>

                <h3 className="text-xl font-bold tracking-tight text-foreground">
                  {active.heading}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {active.summary}
                </p>
              </div>
            </div>

            {/* Key Capabilities */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-border/60">
              {active.capabilities.map((cap) => (
                <div
                  key={cap.label}
                  className="rounded-xl bg-muted/40 border border-border/60 p-3 space-y-1"
                >
                  <p className="text-xs font-semibold text-foreground">
                    {cap.label}
                  </p>
                  <p className="text-[11px] text-muted-foreground leading-snug">
                    {cap.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Stacked Reminder Flow & Dual Portals */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Reminder Flow */}
            <div className="rounded-2xl border border-border bg-background/70 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Reminder Workflow
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                  <Clock className="size-3" />
                  Automated
                </span>
              </div>

              <div className="space-y-4">
                {timelineSteps.map((step, idx) => (
                  <div key={step.title} className="relative flex gap-3.5">
                    {idx < timelineSteps.length - 1 && (
                      <div className="absolute left-4 top-8 -bottom-4 w-px bg-border" />
                    )}
                    <div className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/15">
                      <step.icon className="size-4" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-foreground">
                        {step.title}
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dual Portal Separation */}
            <div className="rounded-2xl border border-border bg-background/70 p-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-muted/40 border border-border/60 p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-primary">
                  <GraduationCap className="size-4" />
                  <span className="text-xs font-bold text-foreground">
                    Student
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-snug">
                  Personal tasks, filters, and deadline alerts.
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 border border-border/60 p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <ShieldCheck className="size-4" />
                  <span className="text-xs font-bold text-foreground">
                    Admin
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-snug">
                  Monitor students, coursework, and broadcasts.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Highlights Strip */}
        <div className="mt-6 pt-5 border-t border-border/60 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Bell, label: "24h Advance Alerts" },
            { icon: Layers, label: "5 Academic Categories" },
            { icon: Globe, label: "Local Timezone Support" },
            { icon: ShieldCheck, label: "Separate Student & Admin Access" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2.5 text-xs font-medium text-muted-foreground"
            >
              <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <item.icon className="size-3.5" />
              </div>
              <span className="text-foreground/90">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
