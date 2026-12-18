"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  PlusCircle,
  Bell,
  Settings,
  User,
  ShieldAlert,
  Users,
  Globe,
  BookOpen,
  Megaphone,
} from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useTasks } from "@/hooks/useTasks";
import { useAuthContext } from "@/context/Auth";

export function NavMain() {
  const pathname = usePathname();
  const { unreadNotificationsCount } = useTasks();
  const { isAdmin } = useAuthContext();

  const studentNavigation = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "All Tasks",
      url: "/dashboard/tasks",
      icon: CheckSquare,
    },
    {
      title: "Add New Task",
      url: "/dashboard/tasks/new",
      icon: PlusCircle,
    },
    {
      title: "Notifications",
      url: "/dashboard/notifications",
      icon: Bell,
      badge: unreadNotificationsCount,
    },
    {
      title: "Settings & Timezone",
      url: "/dashboard/settings",
      icon: Settings,
    },
    {
      title: "Account Profile",
      url: "/dashboard/account",
      icon: User,
    },
  ];

  const adminNavigation = [
    {
      title: "Admin Overview",
      url: "/dashboard",
      icon: ShieldAlert,
    },
    {
      title: "Enrolled Students",
      url: "/dashboard/admin/students",
      icon: Users,
    },
    {
      title: "All Coursework",
      url: "/dashboard/admin/tasks",
      icon: BookOpen,
    },
    {
      title: "Announcements",
      url: "/dashboard/admin/broadcast",
      icon: Megaphone,
    },
    {
      title: "Notifications",
      url: "/dashboard/notifications",
      icon: Bell,
      badge: unreadNotificationsCount,
    },
    {
      title: "Settings & Timezone",
      url: "/dashboard/settings",
      icon: Settings,
    },
    {
      title: "Account Profile",
      url: "/dashboard/account",
      icon: User,
    },
  ];

  const navItems = isAdmin ? adminNavigation : studentNavigation;

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
        {isAdmin ? "Institutional Admin Hub" : "Academic Hub"}
      </SidebarGroupLabel>
      <SidebarMenu className="gap-0.5 mt-1">
        {navItems.map((item) => {
          const isActive =
            item.url === "/dashboard"
              ? pathname === "/dashboard" || pathname === "/dashboard/home"
              : item.url === "/dashboard/tasks"
              ? pathname === "/dashboard/tasks" ||
                (pathname.startsWith("/dashboard/tasks/") && pathname !== "/dashboard/tasks/new")
              : pathname === item.url || pathname.startsWith(item.url + "/");

          return (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                isActive={isActive}
                tooltip={item.title}
                className={`h-9 rounded-xl px-2.5 text-xs font-medium transition-all group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center ${
                  isActive
                    ? isAdmin
                      ? "bg-amber-600 text-white font-semibold shadow-sm hover:bg-amber-700"
                      : "bg-primary text-primary-foreground font-semibold shadow-sm shadow-primary/25 hover:bg-primary/90 hover:text-primary-foreground"
                    : "text-muted-foreground hover:bg-primary/5 hover:text-foreground"
                }`}
              >
                <Link href={item.url} className="flex items-center gap-2.5 w-full group-data-[collapsible=icon]:justify-center overflow-hidden">
                  <item.icon className="size-4 shrink-0" />
                  <span className="truncate group-data-[collapsible=icon]:hidden">{item.title}</span>
                  {item.badge > 0 && (
                    <span
                      className={`ml-auto text-[10px] font-bold px-1.5 py-0.2 rounded-full shrink-0 group-data-[collapsible=icon]:hidden ${
                        isActive
                          ? "bg-white/25 text-white"
                          : "bg-rose-500 text-white"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>

      <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70 mt-4">
        Shortcuts
      </SidebarGroupLabel>
      <SidebarMenu className="gap-0.5 mt-1">
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            tooltip="Public Website"
            className="h-9 rounded-xl px-2.5 text-xs text-muted-foreground hover:bg-primary/5 hover:text-foreground group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center"
          >
            <Link href="/" className="flex items-center gap-2.5 w-full group-data-[collapsible=icon]:justify-center overflow-hidden">
              <Globe className="size-4 shrink-0" />
              <span className="truncate group-data-[collapsible=icon]:hidden">Public Website</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
}
