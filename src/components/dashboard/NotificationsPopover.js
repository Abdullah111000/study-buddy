"use client";

import Link from "next/link";
import { useTasks } from "@/hooks/useTasks";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Bell, CheckCheck, Clock, ArrowRight, BellOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { stripEmojis } from "@/lib/global";

export default function NotificationsPopover() {
  const {
    notifications,
    unreadNotificationsCount,
    markAsRead,
    markAllAsRead,
  } = useTasks();

  const recentNotifications = notifications.slice(0, 5);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative size-9 rounded-xl border-border hover:bg-muted"
        >
          <Bell className="size-4 text-foreground" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-background animate-pulse">
              {unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-80 sm:w-96 rounded-2xl p-0 border-border/80 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 bg-muted/30 border-b border-border/60">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-foreground">
              Notifications
            </span>
            {unreadNotificationsCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                {unreadNotificationsCount} new
              </span>
            )}
          </div>
          {unreadNotificationsCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <CheckCheck className="size-3" />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-border/40">
          {recentNotifications.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <BellOff className="size-8 mx-auto text-muted-foreground/60" />
              <p className="text-xs font-semibold text-foreground">
                No notifications
              </p>
              <p className="text-[11px] text-muted-foreground max-w-[200px] mx-auto">
                You&apos;ll be alerted 24 hours before any academic deadline.
              </p>
            </div>
          ) : (
            recentNotifications.map((n) => {
              const isUnread = !n.read_at;
              return (
                <div
                  key={n.id}
                  onClick={() => isUnread && markAsRead(n.id)}
                  className={cn(
                    "p-3.5 transition-colors cursor-pointer flex items-start gap-3",
                    isUnread
                      ? "bg-primary/5 hover:bg-primary/10"
                      : "hover:bg-muted/40"
                  )}
                >
                  <div
                    className={cn(
                      "size-2 mt-1.5 rounded-full shrink-0",
                      isUnread ? "bg-primary" : "bg-transparent"
                    )}
                  />
                  <div className="space-y-1 flex-1">
                    <p
                      className={cn(
                        "text-xs leading-snug",
                        isUnread
                          ? "font-bold text-foreground"
                          : "font-medium text-muted-foreground"
                      )}
                    >
                      {stripEmojis(n.title || "")}
                    </p>
                    <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                      {n.message}
                    </p>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground/80 pt-0.5">
                      <Clock className="size-3" />
                      <span>{new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-2 border-t border-border/60 bg-muted/20 text-center">
          <Link
            href="/dashboard/notifications"
            className="text-xs font-semibold text-primary hover:text-primary/80 inline-flex items-center gap-1.5 py-1"
          >
            <span>View all notifications</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
