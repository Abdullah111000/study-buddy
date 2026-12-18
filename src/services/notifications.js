import { createClient } from "@/lib/supabase/client";

/**
 * Retrieves notifications for the current user, ordered by newest first
 */
export async function getMyNotifications() {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return [];

  // First ensure reminders are generated for any tasks approaching deadline
  await checkAndGenerateReminders(user.id);

  const { data, error } = await supabase
    .from("notifications")
    .select("*, tasks(id, title, category, due_at, status)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.warn("Error fetching notifications:", error);
    return [];
  }

  return data || [];
}

/**
 * Marks a notification as read
 */
export async function markNotificationAsRead(id) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Marks all notifications as read for current user
 */
export async function markAllNotificationsAsRead() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return;

  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("read_at", null);

  if (error) throw error;
  return true;
}

/**
 * Deletes a notification
 */
export async function deleteNotification(id) {
  const supabase = createClient();
  const { error } = await supabase
    .from("notifications")
    .delete()
    .eq("id", id);

  if (error) throw error;
  return true;
}

/**
 * Checks all pending tasks for deadlines within 24 hours or overdue,
 * and inserts notification reminders if they do not already exist.
 * This satisfies PDF 3 section 5: "Reminder logic: 24 hours before deadline"
 */
export async function checkAndGenerateReminders(userId) {
  const supabase = createClient();
  if (!userId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    userId = user.id;
  }

  try {
    // 1. Try PostgreSQL RPC stored procedure first if migration was run
    const { error: rpcError } = await supabase.rpc("generate_task_reminders", {
      target_user_id: userId,
    });

    if (!rpcError) return;
  } catch {
    // Fall back to client query if RPC not yet created in Supabase
  }

  try {
    // 2. Client-side fallback check
    const { data: pendingTasks, error: taskError } = await supabase
      .from("tasks")
      .select("id, title, category, due_at, status")
      .eq("user_id", userId)
      .eq("status", "pending");

    if (taskError || !pendingTasks || pendingTasks.length === 0) return;

    const { data: existingNotifs } = await supabase
      .from("notifications")
      .select("task_id")
      .eq("user_id", userId)
      .eq("channel", "in_app");

    const notifiedTaskIds = new Set((existingNotifs || []).map((n) => n.task_id));
    const now = Date.now();
    const twentyFourHoursMs = 24 * 60 * 60 * 1000;

    const newNotifications = [];

    for (const task of pendingTasks) {
      if (notifiedTaskIds.has(task.id)) continue;

      const dueTime = new Date(task.due_at).getTime();
      const diffMs = dueTime - now;

      if (diffMs <= twentyFourHoursMs) {
        const isOverdue = diffMs < 0;
        const dueFormatted = new Date(task.due_at).toLocaleString();

        const title = isOverdue
          ? `Overdue Alert: ${task.title}`
          : `24-Hour Reminder: ${task.title}`;

        const message = isOverdue
          ? `Your ${task.category} "${task.title}" was due on ${dueFormatted}. Please finish and submit it!`
          : `Your ${task.category} "${task.title}" is due soon on ${dueFormatted} (within 24 hours).`;

        newNotifications.push({
          user_id: userId,
          task_id: task.id,
          title,
          message,
          scheduled_for: new Date().toISOString(),
          sent_at: new Date().toISOString(),
          channel: "in_app",
        });
      }
    }

    if (newNotifications.length > 0) {
      await supabase.from("notifications").insert(newNotifications);
    }
  } catch (err) {
    console.warn("Reminder generator error:", err);
  }
}
