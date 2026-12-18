"use client";

import { useTaskContext } from "@/context/TaskContext";

/**
 * Custom hook to interact with Task management and notifications
 */
export function useTasks() {
  const context = useTaskContext();
  if (!context) {
    throw new Error("useTasks must be used within a TaskProvider");
  }
  return context;
}

export default useTasks;
