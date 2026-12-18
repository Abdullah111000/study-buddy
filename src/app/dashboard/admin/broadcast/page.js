"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthContext } from "@/context/Auth";
import { getAllProfilesForAdmin } from "@/services/profiles";
import { createClient } from "@/lib/supabase/client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { showToast } from "@/lib/global";
import {
  Megaphone,
  Send,
  ArrowLeft,
  Users,
  Bell,
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldAlert,
} from "lucide-react";

export default function AdminBroadcastPage() {
  const { isAdmin } = useAuthContext();
  const [profiles, setProfiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sentCount, setSentCount] = useState(0);

  useEffect(() => {
    async function load() {
      try {
        const data = await getAllProfilesForAdmin();
        setProfiles(data);
      } catch (err) {
        console.warn("Failed to load students:", err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const students = profiles.filter((p) => p.role === "student");

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      return showToast("Please provide both headline and announcement body", "error");
    }
    if (students.length === 0) {
      return showToast("No registered students found to broadcast to", "error");
    }

    setIsSending(true);
    try {
      const supabase = createClient();
      const notifs = students.map((s) => ({
        user_id: s.id,
        title: `Campus Announcement: ${title.trim()}`,
        message: message.trim(),
        channel: "in_app",
        scheduled_for: new Date().toISOString(),
        sent_at: new Date().toISOString(),
      }));

      const { error } = await supabase.from("notifications").insert(notifs);
      if (error) throw error;

      showToast(`Announcement broadcasted to ${students.length} student(s)!`, "success");
      setSentCount((prev) => prev + 1);
      setTitle("");
      setMessage("");
    } catch (err) {
      showToast(err.message || "Failed to broadcast announcement", "error");
    } finally {
      setIsSending(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="py-20 text-center space-y-3">
        <ShieldAlert className="size-12 mx-auto text-amber-500" />
        <h2 className="text-xl font-bold">Admin Privileges Required</h2>
        <p className="text-xs text-muted-foreground">This page is for administrators only.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="size-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
            <Megaphone className="size-7 text-primary" />
            <span>Campus Broadcast Announcements</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Instantly dispatch notifications to all enrolled students&apos; notification bell
          </p>
        </div>
      </div>

      <Card className="border border-border/80 shadow-md">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
            <Bell className="size-4" />
            <span>Official Alert Dispatch</span>
          </div>
          <CardTitle className="text-xl">Compose Student Notification</CardTitle>
          <CardDescription className="text-xs">
            Broadcast urgent deadlines, timetable updates, exam notices, or general campus announcements.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleBroadcast} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Announcement Headline *
              </label>
              <Input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Midterm Results Declared, Lab Submission Postponed..."
                className="h-11 rounded-xl bg-background border-border text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Announcement Body *
              </label>
              <Textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write the full announcement text, instructions, and deadlines that students will read in their notification popover..."
                className="rounded-xl bg-background border-border text-sm leading-relaxed"
              />
            </div>

            <div className="p-4 rounded-2xl border border-primary/20 bg-primary/5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Users className="size-4 text-primary" />
                <span className="text-muted-foreground">Target Audience:</span>
              </div>
              <span className="font-bold text-primary">
                {isLoading ? "Counting..." : `All ${students.length} Enrolled Student(s)`}
              </span>
            </div>

            {/* Live Preview */}
            {(title || message) && (
              <div className="p-4 rounded-2xl border border-border bg-muted/30 space-y-2">
                <p className="text-[11px] font-bold uppercase text-muted-foreground tracking-wider">
                  Live Student Notification Preview:
                </p>
                <div className="p-3.5 rounded-xl border border-primary/30 bg-primary/5 space-y-1">
                  <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Megaphone className="size-3.5 text-primary shrink-0" />
                    <span>Campus Announcement: {title || "Untitled Announcement"}</span>
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {message || "Message body will appear here..."}
                  </p>
                  <p className="text-[10px] text-muted-foreground/80 pt-1 flex items-center gap-1">
                    <Clock className="size-3" />
                    <span>Just now • In-app notification</span>
                  </p>
                </div>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                disabled={isSending || students.length === 0}
                className="rounded-xl h-11 px-6 font-semibold text-xs bg-gradient-to-r from-primary to-primary/85 shadow-md shadow-primary/25 gap-2"
              >
                {isSending ? <Spinner /> : <Send className="size-4" />}
                <span>{isSending ? "Broadcasting..." : "Dispatch to All Students"}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
