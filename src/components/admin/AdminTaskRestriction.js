"use client";

import Link from "next/link";
import { ShieldAlert, Users, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminTaskRestriction() {
  return (
    <div className="max-w-xl mx-auto py-12">
      <Card className="border border-amber-500/30 bg-amber-500/5 shadow-sm">
        <CardContent className="p-8 text-center space-y-4">
          <div className="size-14 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="size-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-foreground">
              Student Accounts Only
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Administrator accounts are for monitoring students and coursework only. To create or manage your own tasks, please sign in with a student account.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/dashboard">
              <Button variant="outline" className="rounded-xl gap-2 text-xs font-semibold">
                <ArrowLeft className="size-4" />
                <span>Admin Overview</span>
              </Button>
            </Link>
            <Link href="/dashboard/admin/students">
              <Button className="rounded-xl gap-2 text-xs font-semibold">
                <Users className="size-4" />
                <span>View Students</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
