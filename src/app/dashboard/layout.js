import ProtectedRoute from "@/components/ProtectedRoute";
import { AppSidebar } from "@/components/app-sidebar";
import NavBreadcrumb from "@/components/nav-breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import ThemeToggle from "@/components/root/Header/ThemeToggle";
import NotificationsPopover from "@/components/dashboard/NotificationsPopover";

export const metadata = {
  title: "Dashboard — Study Buddy",
  description: "Study Buddy Student & Admin Dashboard",
};

export default function DashboardLayout({ children }) {
  return (
    <ProtectedRoute>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="bg-muted/15 flex flex-col min-h-screen">
          <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-border/80 bg-background/80 px-4 backdrop-blur-xl">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="-ml-1 rounded-xl hover:bg-muted" />
              <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
              <NavBreadcrumb />
            </div>
            <div className="flex items-center gap-2.5">
              <NotificationsPopover />
              <ThemeToggle />
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
