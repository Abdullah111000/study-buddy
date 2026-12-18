"use client";

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { useAuthContext } from "@/context/Auth";
import {
  getMyTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleTaskComplete,
} from "@/services/tasks";
import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "@/services/notifications";
import { showToast } from "@/lib/global";

const TaskContext = createContext();

export function TaskProvider({ children }) {
  const { user, isAuth, isAdmin } = useAuthContext();
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [isLoadingNotifs, setIsLoadingNotifs] = useState(false);
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all"); // 'all' | 'pending' | 'completed' | 'due_soon' | 'overdue'
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch all tasks (student accounts only)
  const refreshTasks = useCallback(async () => {
    if (!isAuth || !user || isAdmin) {
      setTasks([]);
      return;
    }
    setIsLoadingTasks(true);
    try {
      const data = await getMyTasks();
      setTasks(data);
    } catch (err) {
      console.warn("Could not load tasks:", err);
    } finally {
      setIsLoadingTasks(false);
    }
  }, [isAuth, user, isAdmin]);

  // Fetch notifications
  const refreshNotifications = useCallback(async () => {
    if (!isAuth || !user) {
      setNotifications([]);
      return;
    }
    setIsLoadingNotifs(true);
    try {
      const data = await getMyNotifications();
      setNotifications(data);
    } catch (err) {
      console.warn("Could not load notifications:", err);
    } finally {
      setIsLoadingNotifs(false);
    }
  }, [isAuth, user]);

  // Load tasks and notifications when user is authenticated
  useEffect(() => {
    if (isAuth && user) {
      refreshTasks();
      refreshNotifications();

      // Periodic check every 60 seconds for live reminder triggers
      const interval = setInterval(() => {
        refreshNotifications();
      }, 60000);

      return () => clearInterval(interval);
    } else {
      setTasks([]);
      setNotifications([]);
    }
  }, [isAuth, user, refreshTasks, refreshNotifications]);

  // Task Actions (restricted to student accounts)
  const handleCreateTask = async (taskData) => {
    if (isAdmin) {
      const err = new Error(
        "Admin accounts cannot create personal tasks. Please sign in as a student."
      );
      showToast(err.message, "error");
      throw err;
    }
    try {
      const newTask = await createTask(taskData);
      setTasks((prev) => [newTask, ...prev]);
      showToast("Task created successfully", "success");
      refreshNotifications();
      return newTask;
    } catch (err) {
      showToast(err.message || "Failed to create task", "error");
      throw err;
    }
  };

  const handleUpdateTask = async (id, taskData) => {
    if (isAdmin) {
      const err = new Error(
        "Admin accounts cannot modify personal tasks. Please sign in as a student."
      );
      showToast(err.message, "error");
      throw err;
    }
    try {
      const updated = await updateTask(id, taskData);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      showToast("Task updated successfully", "success");
      refreshNotifications();
      return updated;
    } catch (err) {
      showToast(err.message || "Failed to update task", "error");
      throw err;
    }
  };

  const handleToggleComplete = async (id, currentStatus) => {
    if (isAdmin) {
      showToast(
        "Admin accounts cannot perform tasks. Please sign in as a student.",
        "error"
      );
      return;
    }
    const nextStatus = currentStatus === "completed" ? "pending" : "completed";
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t))
    );

    try {
      const updated = await toggleTaskComplete(id, currentStatus);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      const msg =
        nextStatus === "completed"
          ? "Task marked as completed."
          : "Task marked as pending.";
      showToast(msg, "success");
      refreshNotifications();
      return updated;
    } catch (err) {
      // Revert on error
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: currentStatus } : t))
      );
      showToast(err.message || "Failed to update task status", "error");
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      showToast("Task deleted", "info");
      refreshNotifications();
    } catch (err) {
      showToast(err.message || "Failed to delete task", "error");
      throw err;
    }
  };

  // Notification Actions
  const handleMarkAsRead = async (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
    );
    try {
      await markNotificationAsRead(id);
    } catch (err) {
      console.warn("Failed to mark notification read:", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, read_at: new Date().toISOString() }))
    );
    try {
      await markAllNotificationsAsRead();
      showToast("All notifications marked as read", "success");
    } catch (err) {
      console.warn("Failed to mark all notifications read:", err);
    }
  };

  const handleDeleteNotification = async (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    try {
      await deleteNotification(id);
    } catch (err) {
      console.warn("Failed to delete notification:", err);
    }
  };

  // Derived Task Calculations
  const stats = useMemo(() => {
    const now = Date.now();
    const twentyFourHoursMs = 24 * 60 * 60 * 1000;

    let total = tasks.length;
    let completed = 0;
    let overdue = 0;
    let dueSoon = 0;
    let pending = 0;

    tasks.forEach((task) => {
      if (task.status === "completed") {
        completed++;
      } else {
        pending++;
        const dueTime = new Date(task.due_at).getTime();
        const diff = dueTime - now;

        if (diff < 0) {
          overdue++;
        } else if (diff <= twentyFourHoursMs) {
          dueSoon++;
        }
      }
    });

    return { total, completed, overdue, dueSoon, pending };
  }, [tasks]);

  // Filtered Tasks for UI
  const filteredTasks = useMemo(() => {
    const now = Date.now();
    const twentyFourHoursMs = 24 * 60 * 60 * 1000;

    return tasks.filter((task) => {
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const titleMatch = task.title?.toLowerCase().includes(query);
        const descMatch = task.description?.toLowerCase().includes(query);
        const subjectMatch = task.subject?.toLowerCase().includes(query);
        if (!titleMatch && !descMatch && !subjectMatch) return false;
      }

      // Category filter
      if (filterCategory !== "all" && task.category !== filterCategory) {
        return false;
      }

      // Status filter
      if (filterStatus === "completed" && task.status !== "completed") return false;
      if (filterStatus === "pending" && task.status !== "pending") return false;

      if (filterStatus === "overdue") {
        if (task.status === "completed") return false;
        const diff = new Date(task.due_at).getTime() - now;
        if (diff >= 0) return false;
      }

      if (filterStatus === "due_soon") {
        if (task.status === "completed") return false;
        const diff = new Date(task.due_at).getTime() - now;
        if (diff < 0 || diff > twentyFourHoursMs) return false;
      }

      return true;
    });
  }, [tasks, searchQuery, filterCategory, filterStatus]);

  // Unread notifications count
  const unreadNotificationsCount = useMemo(() => {
    return notifications.filter((n) => !n.read_at).length;
  }, [notifications]);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        filteredTasks,
        notifications,
        unreadNotificationsCount,
        isLoadingTasks,
        isLoadingNotifs,
        stats,
        filterCategory,
        setFilterCategory,
        filterStatus,
        setFilterStatus,
        searchQuery,
        setSearchQuery,
        refreshTasks,
        refreshNotifications,
        createTask: handleCreateTask,
        updateTask: handleUpdateTask,
        toggleTaskComplete: handleToggleComplete,
        deleteTask: handleDeleteTask,
        markAsRead: handleMarkAsRead,
        markAllAsRead: handleMarkAllAsRead,
        deleteNotification: handleDeleteNotification,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export const useTaskContext = () => useContext(TaskContext);
export default TaskContext;
