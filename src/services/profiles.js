import { createClient } from "@/lib/supabase/client";

/**
 * Retrieves the current user's profile
 */
export async function getMyProfile() {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !data) {
    const fallbackProfile = {
      id: user.id,
      full_name:
        user.user_metadata?.full_name || user.email?.split("@")[0] || "Student",
      role: user.user_metadata?.role || "student",
      timezone: "Asia/Karachi",
    };
    try {
      await supabase.from("profiles").upsert(fallbackProfile);
    } catch {
      // ignore
    }
    return fallbackProfile;
  }

  return data;
}

/**
 * Updates profile information (full_name, timezone, avatar_url, etc.)
 */
export async function updateProfile(data) {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) throw new Error("Please sign in");

  const updates = {
    ...data,
    updated_at: new Date().toISOString(),
  };

  const { data: updated, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", user.id)
    .select()
    .single();

  if (error) throw error;
  return updated;
}

/**
 * Admin function: retrieves all student profiles with their task counts
 */
export async function getAllProfilesForAdmin() {
  const supabase = createClient();
  
  // Fetch profiles
  const { data: profiles, error: pError } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (pError) throw pError;

  // Fetch all tasks to compute accurate task count per student
  const { data: tasks } = await supabase
    .from("tasks")
    .select("id, user_id, status, category");

  const tasksByUser = {};
  (tasks || []).forEach((t) => {
    if (!tasksByUser[t.user_id]) tasksByUser[t.user_id] = [];
    tasksByUser[t.user_id].push(t);
  });

  return (profiles || []).map((p) => {
    const userTasks = tasksByUser[p.id] || [];
    return {
      ...p,
      tasksCount: userTasks.length,
      completedCount: userTasks.filter((t) => t.status === "completed").length,
      pendingCount: userTasks.filter((t) => t.status === "pending").length,
    };
  });
}
