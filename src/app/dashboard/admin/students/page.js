"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAuthContext } from "@/context/Auth";
import { getAllProfilesForAdmin } from "@/services/profiles";
import { getAllTasksForAdmin } from "@/services/tasks";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Users,
  Search,
  RotateCw,
  Eye,
  GraduationCap,
  Calendar,
  ArrowLeft,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";

export default function EnrolledStudentsPage() {
  const { isAdmin } = useAuthContext();
  const [profiles, setProfiles] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userSearch, setUserSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const loadStudents = async () => {
    setIsLoading(true);
    try {
      const [fetchedProfiles, fetchedTasks] = await Promise.all([
        getAllProfilesForAdmin(),
        getAllTasksForAdmin(),
      ]);
      setProfiles(fetchedProfiles);
      setAllTasks(fetchedTasks);
    } catch (err) {
      console.warn("Failed to load students:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  // Filter ONLY students (exclude admin accounts completely from this directory)
  const studentProfiles = useMemo(() => {
    return profiles.filter((p) => p.role === "student");
  }, [profiles]);

  const filteredStudents = useMemo(() => {
    return studentProfiles.filter((p) => {
      if (!userSearch.trim()) return true;
      const q = userSearch.toLowerCase();
      return (
        p.full_name?.toLowerCase().includes(q) ||
        p.timezone?.toLowerCase().includes(q)
      );
    });
  }, [studentProfiles, userSearch]);

  const studentTasks = useMemo(() => {
    if (!selectedStudent) return [];
    return allTasks.filter((t) => t.user_id === selectedStudent.id);
  }, [selectedStudent, allTasks]);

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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="size-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
              <Users className="size-7 text-primary" />
              <span>Enrolled Students Directory</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Monitor student accounts, academic activity, and individual coursework
            </p>
          </div>
        </div>

        <Button
          onClick={loadStudents}
          disabled={isLoading}
          variant="outline"
          className="rounded-xl h-10 px-4 text-xs font-semibold gap-1.5"
        >
          <RotateCw className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>Refresh Directory</span>
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between p-4 rounded-2xl border border-border/80 bg-card shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            type="text"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            placeholder="Search students by name or timezone..."
            className="pl-10 h-10 rounded-xl bg-background border-border text-sm"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Showing <b>{filteredStudents.length}</b> of <b>{studentProfiles.length}</b> enrolled student(s)
        </p>
      </div>

      {/* Students Table */}
      <Card className="border border-border/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4 font-bold">Student Name</th>
                <th className="py-3.5 px-4 font-bold">Role</th>
                <th className="py-3.5 px-4 font-bold">Timezone</th>
                <th className="py-3.5 px-4 font-bold">Registration Date</th>
                <th className="py-3.5 px-4 font-bold">Tasks (Done / Total)</th>
                <th className="py-3.5 px-4 font-bold text-right">Student Work</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <Spinner className="size-6 mx-auto text-primary" />
                    <p className="text-xs text-muted-foreground mt-2">Loading student directory...</p>
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted-foreground">
                    {userSearch ? "No students matched your search." : "No students enrolled yet."}
                  </td>
                </tr>
              ) : (
                filteredStudents.map((p) => {
                  const initials = (p.full_name || "S")
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2);

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-medium">
                        <div className="flex items-center gap-3">
                          <div className="size-9 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center text-xs shadow-xs">
                            {initials}
                          </div>
                          <div>
                            <p className="font-bold text-foreground text-sm">
                              {p.full_name || "Student"}
                            </p>
                            <p className="text-[10px] text-muted-foreground font-mono">
                              ID: {p.id.slice(0, 16)}...
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                          Student
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-muted-foreground font-medium">
                        {p.timezone || "Asia/Karachi"}
                      </td>
                      <td className="py-3.5 px-4 text-muted-foreground">
                        {new Date(p.created_at).toLocaleDateString([], {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-foreground">
                          {p.completedCount || 0}
                        </span>
                        <span className="text-muted-foreground">
                          {" "}
                          / {p.tasksCount || 0}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedStudent(p)}
                          className="h-8 px-3 rounded-lg text-xs gap-1.5 hover:bg-primary/10 hover:text-primary font-semibold"
                        >
                          <Eye className="size-3.5" />
                          <span>Inspect Tasks</span>
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Inspect Student Modal */}
      <Dialog
        open={Boolean(selectedStudent)}
        onOpenChange={(open) => !open && setSelectedStudent(null)}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-lg flex items-center gap-2">
              <GraduationCap className="size-5 text-primary" />
              <span>{selectedStudent?.full_name}&apos;s Academic Tasks</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Coursework and deadlines created by this student
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 max-h-80 overflow-y-auto py-2">
            {studentTasks.length === 0 ? (
              <p className="text-xs text-muted-foreground py-8 text-center">
                This student has not created any tasks yet.
              </p>
            ) : (
              studentTasks.map((st) => (
                <div
                  key={st.id}
                  className="p-3.5 rounded-xl border border-border bg-card flex items-center justify-between text-xs"
                >
                  <div className="space-y-1">
                    <p className="font-bold text-foreground text-sm">{st.title}</p>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="capitalize">{st.category}</span>
                      {st.subject && <span>• {st.subject}</span>}
                      <span>• Due {new Date(st.due_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      st.status === "completed"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {st.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
