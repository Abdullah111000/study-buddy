import { Geist, Geist_Mono } from "next/font/google";
import "@/styles/globals.css";
import AppProvider from "@/context/AppProvider";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })

export const metadata = {
  title: "Study Buddy — Your Academic Task Manager",
  description:
    "Never miss a deadline again. Study Buddy helps students manage assignments, quizzes, projects and proposals with smart reminders and a beautiful dashboard.",
  keywords: ["study buddy", "student planner", "deadline reminder", "academic tasks", "assignment tracker", "quiz manager", "study app", "task manager"],
  authors: [{ name: "Study Buddy" }],
  openGraph: {
    title: "Study Buddy — Your Academic Task Manager",
    description: "Never miss a deadline again. Manage your academic tasks with smart reminders.",
    siteName: "Study Buddy",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen`}>
        <AppProvider>
          {children}
          <Toaster position="top-center" />
        </AppProvider>
      </body>
    </html>
  );
}
