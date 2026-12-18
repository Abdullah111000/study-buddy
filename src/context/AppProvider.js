"use client";

import { ThemeProvider } from "next-themes";
import AuthProvider from "./Auth";
import { TaskProvider } from "./TaskContext";
import ScreenLoader from "./ScreenLoader";

export default function AppProvider({ children }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <AuthProvider>
        <TaskProvider>
          <ScreenLoader>{children}</ScreenLoader>
        </TaskProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
