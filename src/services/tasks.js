import { createClient } from "@/lib/supabase/client";

async function assertStudentAccount(supabase, user) {
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const role = profile?.role || user.user_metadata?.role || "student";
  if (role === "admin") {
    throw new Error(
      "Admin accounts cannot create or perform personal tasks. Please sign in as a student."
    );
  }
}

function assertNotPastDueDate(dueAtValue) {
  if (!dueAtValue) {
    throw new Error("Please select a submission deadline.");
  }
  const dueDate = new Date(dueAtValue);
  if (Number.isNaN(dueDate.getTime())) {
    throw new Error("Invalid submission deadline.");
  }
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  if (dueDate.getTime() < startOfToday.getTime()) {
    throw new Error("Past dates are disabled. Please select today or a future date.");
  }
}

/**
 * Creates a new task for a student account
 */
export async function createTask(values) {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) throw new Error("Please sign in to create a task");

  await assertStudentAccount(supabase, user);

  const dueAt = values.dueAt || values.due_at;
  assertNotPastDueDate(dueAt);

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      user_id: user.id,
      title: values.title.trim(),
      description: values.description ? values.description.trim() : null,
      category: values.category,
      subject: values.subject ? values.subject.trim() : null,
      due_at: dueAt,
      status: "pending",
    })
    .select()
    .single();

  if (error) throw error;

  // Proactively check if this task is due within 24h and create notification
  try {
    const dueTime = new Date(data.due_at).getTime();
    const now = Date.now();
    const diffHours = (dueTime - now) / (1000 * 60 * 60);

    if (diffHours <= 24) {
      const isOverdue = diffHours < 0;
      const title = isOverdue
        ? `Overdue: "${data.title}" (${data.category})`
        : `24-Hour Reminder: "${data.title}" is due soon!`;
      const message = isOverdue
        ? `Your ${data.category} "${data.title}" was due on ${new Date(data.due_at).toLocaleString()}. Please submit it soon!`
        : `Your ${data.category} "${data.title}" is due on ${new Date(data.due_at).toLocaleString()} (within 24 hours). Don't forget!`;

      await supabase.from("notifications").insert({
        user_id: user.id,
        task_id: data.id,
        title,
        message,
        scheduled_for: new Date().toISOString(),
        sent_at: new Date().toISOString(),
        channel: "in_app",
      });
    }
  } catch (notifErr) {
    console.warn("Proactive notification notice:", notifErr);
  }

  return data;
}

/**
 * Retrieves tasks for the authenticated user, ordered by due date
 */
export async function getMyTasks(filters = {}) {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) throw new Error("Please sign in to view your tasks");

  let query = supabase.from("tasks").select("*");
  query = query.eq("user_id", user.id);

  if (filters.category && filters.category !== "all") {
    query = query.eq("category", filters.category);
  }

  if (filters.status && filters.status !== "all") {
    if (filters.status === "completed") {
      query = query.eq("status", "completed");
    } else if (filters.status === "pending") {
      query = query.eq("status", "pending");
    }
  }

  query = query.order("due_at", { ascending: true });

  const { data, error } = await query;
  if (error) throw error;

  return data || [];
}

/**
 * Retrieves a single task by ID
 */
export async function getTaskById(id) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Updates a task by ID
 */
export async function updateTask(id, values) {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) throw new Error("Please sign in to update a task");
  await assertStudentAccount(supabase, user);

  const updatePayload = {
    updated_at: new Date().toISOString(),
  };

  if (values.title !== undefined) updatePayload.title = values.title.trim();
  if (values.description !== undefined) updatePayload.description = values.description?.trim() || null;
  if (values.category !== undefined) updatePayload.category = values.category;
  if (values.subject !== undefined) updatePayload.subject = values.subject?.trim() || null;
  if (values.dueAt !== undefined || values.due_at !== undefined) {
    const nextDueAt = values.dueAt || values.due_at;
    assertNotPastDueDate(nextDueAt);
    updatePayload.due_at = nextDueAt;
  }
  if (values.status !== undefined) updatePayload.status = values.status;

  const { data, error } = await supabase
    .from("tasks")
    .update(updatePayload)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Toggles task status between pending and completed
 */
export async function toggleTaskComplete(id, currentStatus) {
  const newStatus = currentStatus === "completed" ? "pending" : "completed";
  return updateTask(id, { status: newStatus });
}

/**
 * Deletes a task by ID
 */
export async function deleteTask(id) {
  const supabase = createClient();
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) throw error;
  return true;
}

/**
 * Admin function: fetches all tasks across students and enriches with profile data
 */
export async function getAllTasksForAdmin() {
  const supabase = createClient();
  
  const [tasksRes, profilesRes] = await Promise.all([
    supabase.from("tasks").select("*").order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, full_name, role, timezone"),
  ]);

  if (tasksRes.error) throw tasksRes.error;

  const profileMap = new Map();
  (profilesRes.data || []).forEach((p) => {
    profileMap.set(p.id, p);
  });

  return (tasksRes.data || []).map((t) => ({
    ...t,
    profile: profileMap.get(t.user_id) || { full_name: "Student", role: "student" },
  }));
}
