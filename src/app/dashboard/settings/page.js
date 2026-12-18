"use client";

import { useState, useEffect } from "react";
import { useAuthContext } from "@/context/Auth";
import { updateProfile } from "@/services/profiles";
import { siteConfig } from "@/config/site";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { showToast } from "@/lib/global";
import { Spinner } from "@/components/ui/spinner";
import {
  Settings,
  Clock,
  Globe,
  Bell,
  Check,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

export default function SettingsPage() {
  const { user, refreshProfile } = useAuthContext();
  const [selectedTimezone, setSelectedTimezone] = useState(
    user?.timezone || siteConfig.defaultTimezone
  );
  const [isSavingTimezone, setIsSavingTimezone] = useState(false);
  const [inAppAlerts, setInAppAlerts] = useState(true);
  const [twentyFourHourAlerts, setTwentyFourHourAlerts] = useState(true);

  useEffect(() => {
    if (user?.timezone) {
      setSelectedTimezone(user.timezone);
    }
  }, [user]);

  const handleSaveTimezone = async () => {
    setIsSavingTimezone(true);
    try {
      await updateProfile({ timezone: selectedTimezone });
      await refreshProfile();
      showToast("Timezone preference saved.", "success");
    } catch (err) {
      showToast(err.message || "Failed to update timezone", "error");
    } finally {
      setIsSavingTimezone(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
          <Settings className="size-7 text-primary" />
          <span>Preferences & Timezone</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Configure how deadlines are displayed and how you receive alerts
        </p>
      </div>

      {/* Timezone Card */}
      <Card className="border border-border/80 shadow-xs">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
            <Globe className="size-4" />
            <span>Timezone Localization</span>
          </div>
          <CardTitle className="text-lg">Academic Deadline Timezone</CardTitle>
          <CardDescription className="text-xs leading-relaxed">
            All assignment and quiz submission deadlines are calculated and stored in UTC, and displayed in your preferred local timezone. Default is Pakistan Standard Time (PKT, Asia/Karachi).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Select Timezone
            </label>
            <select
              value={selectedTimezone}
              onChange={(e) => setSelectedTimezone(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {siteConfig.timezones.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              onClick={handleSaveTimezone}
              disabled={isSavingTimezone}
              className="rounded-xl h-10 px-5 text-xs font-semibold gap-1.5 shadow-sm"
            >
              {isSavingTimezone ? <Spinner /> : <Check className="size-4" />}
              <span>Save Timezone</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notification Preferences Card */}
      <Card className="border border-border/80 shadow-xs">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
            <Bell className="size-4" />
            <span>Reminder Rules</span>
          </div>
          <CardTitle className="text-lg">Deadline Reminders</CardTitle>
          <CardDescription className="text-xs">
            Manage the notification frequency for your coursework
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 divide-y divide-border/60">
          <div className="flex items-center justify-between pt-2">
            <div className="space-y-0.5 max-w-md">
              <p className="text-sm font-bold text-foreground">
                24-Hour Advance Warning
              </p>
              <p className="text-xs text-muted-foreground">
                Trigger an automated notification 24 hours before any assignment or quiz deadline expires.
              </p>
            </div>
            <Switch
              checked={twentyFourHourAlerts}
              onCheckedChange={setTwentyFourHourAlerts}
            />
          </div>

          <div className="flex items-center justify-between pt-4">
            <div className="space-y-0.5 max-w-md">
              <p className="text-sm font-bold text-foreground">
                In-App Dashboard Alerts
              </p>
              <p className="text-xs text-muted-foreground">
                Display the alert badge in the header bell and on your dashboard overview.
              </p>
            </div>
            <Switch
              checked={inAppAlerts}
              onCheckedChange={setInAppAlerts}
            />
          </div>
        </CardContent>
      </Card>

      {/* Privacy & Security Info */}
      <Card className="border border-emerald-500/30 bg-emerald-500/5 shadow-xs">
        <CardContent className="p-5 flex items-start gap-3.5">
          <ShieldCheck className="size-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
              Account Privacy Protection Active
            </p>
            <p className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 leading-relaxed">
              Your profile, academic tasks, and deadline notifications are kept strictly private to your account. Other students cannot view or modify your records.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
