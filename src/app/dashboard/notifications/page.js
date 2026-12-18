"use client";

import { useState } from "react";
import Link from "next/link";
import { useTasks } from "@/hooks/useTasks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Bell,
  CheckCheck,
  Trash2,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  BellOff,
  Megaphone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { stripEmojis } from "@/lib/global";
import { useAuthContext } from "@/context/Auth";

export default function NotificationsPage() {
  const {
    notifications,
    unreadNotificationsCount,
    isLoadingNotifs,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useTasks();

  const { isAdmin } = useAuthContext();
  const [filter, setFilter] = useState("all"); // 'all' | 'unread' | 'read'

  const filteredNotifs = notifications.filter((n) => {
    if (filter === "unread") return !n.read_at;
    if (filter === "read") return !!n.read_at;
    return true;
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
            <Bell className="size-7 text-primary" />
            <span>Deadline Notifications</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Automatic 24-hour advance warnings and overdue deadline alerts
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={refreshNotifications}
            disabled={isLoadingNotifs}
            className="rounded-xl h-9 px-3 text-xs gap-1.5"
          >
            <RotateCw
              className={`size-3.5 ${isLoadingNotifs ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </Button>

          {unreadNotificationsCount > 0 && (
            <Button
              size="sm"
              onClick={markAllAsRead}
              className="rounded-xl h-9 px-3.5 text-xs font-semibold gap-1.5 shadow-sm"
            >
              <CheckCheck className="size-3.5" />
              <span>Mark all read</span>
            </Button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {[
          { label: "All", value: "all", count: notifications.length },
          { label: "Unread", value: "unread", count: unreadNotificationsCount },
          {
            label: "Read",
            value: "read",
            count: notifications.length - unreadNotificationsCount,
          },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={cn(
              "px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border flex items-center gap-1.5",
              filter === tab.value
                ? "bg-primary text-primary-foreground border-primary shadow-xs"
                : "bg-card text-muted-foreground border-border hover:bg-muted"
            )}
          >
            <span>{tab.label}</span>
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.2 rounded-full",
                filter === tab.value
                  ? "bg-white/20 text-white"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {isLoadingNotifs ? (
        <div className="py-20 text-center space-y-3">
          <div className="size-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-muted-foreground">Checking notifications...</p>
        </div>
      ) : filteredNotifs.length === 0 ? (
        <Card className="border border-dashed border-border/80">
          <CardContent className="p-12 text-center space-y-3">
            <div className="size-12 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
              <BellOff className="size-6 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-foreground">
                No notifications to display
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                {filter !== "all"
                  ? `You have no ${filter} notifications.`
                  : "Study Buddy automatically reminds you 24 hours before any assignment or quiz deadline."}
              </p>
            </div>
            <Link href={isAdmin ? "/dashboard/admin/tasks" : "/dashboard/tasks"}>
              <Button size="sm" variant="outline" className="rounded-xl text-xs">
                {isAdmin ? "View All Coursework" : "View Academic Tasks"}
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredNotifs.map((n) => {
            const isUnread = !n.read_at;
            const cleanTitle = stripEmojis(n.title || "");
            const isAlert = cleanTitle.toLowerCase().includes("overdue");
            const isAnnouncement = cleanTitle.toLowerCase().includes("announcement");

            return (
              <Card
                key={n.id}
                className={cn(
                  "border transition-all duration-200 hover:shadow-xs",
                  isUnread
                    ? isAlert
                      ? "border-rose-500/40 bg-rose-500/5"
                      : "border-primary/40 bg-primary/5"
                    : "border-border/80 bg-card"
                )}
              >
                <CardContent className="p-4 sm:p-5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={cn(
                        "size-10 rounded-2xl flex items-center justify-center shrink-0 mt-0.5",
                        isAlert
                          ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                          : "bg-primary/15 text-primary"
                      )}
                    >
                      {isAlert ? (
                        <AlertTriangle className="size-5" />
                      ) : isAnnouncement ? (
                        <Megaphone className="size-5" />
                      ) : (
                        <Clock className="size-5" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4
                          className={cn(
                            "text-sm leading-snug",
                            isUnread
                              ? "font-bold text-foreground"
                              : "font-semibold text-muted-foreground"
                          )}
                        >
                          {cleanTitle}
                        </h4>
                        {isUnread && (
                          <span className="px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[9px] font-extrabold uppercase">
                            New
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {n.message}
                      </p>

                      <div className="flex items-center gap-3 pt-1 text-[11px] text-muted-foreground/80">
                        <span className="flex items-center gap-1">
                          <Clock className="size-3" />
                          <span>
                            {new Date(n.created_at).toLocaleString([], {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </span>
                        <span className="text-border">•</span>
                        <span className="capitalize">{n.channel.replace("_", " ")}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {isUnread && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markAsRead(n.id)}
                        className="rounded-xl h-8 px-2.5 text-xs text-primary hover:text-primary hover:bg-primary/10"
                        title="Mark as read"
                      >
                        <CheckCircle2 className="size-3.5 mr-1" />
                        <span>Read</span>
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteNotification(n.id)}
                      className="size-8 rounded-xl text-muted-foreground hover:text-destructive"
                      title="Delete notification"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
