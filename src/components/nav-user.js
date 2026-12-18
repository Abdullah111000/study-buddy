"use client";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChevronsUpDown, LogOut } from "lucide-react";
import { useAuthContext } from "@/context/Auth";
import { useRouter } from "next/navigation";

export function NavUser() {
    const { isMobile } = useSidebar();
    const { user, handleLogout } = useAuthContext();
    const router = useRouter();

    const displayName = user?.fullName || "Student Account";
    const displayEmail = user?.email || "student@studybuddy.app";
    const initials = displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="rounded-xl data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center"
                        >
                            <Avatar className="h-8 w-8 rounded-lg border border-border shrink-0">
                                <AvatarImage src={user?.photoURL} alt={displayName} />
                                <AvatarFallback className="rounded-lg bg-primary/10 text-primary text-xs font-bold">
                                    {initials || "SB"}
                                </AvatarFallback>
                            </Avatar>
                            <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                                <span className="truncate font-medium">{displayName}</span>
                                <span className="truncate text-xs text-muted-foreground">{displayEmail}</span>
                            </div>
                            <ChevronsUpDown className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-xl border-border shadow-xl"
                        side={isMobile ? "bottom" : "right"}
                        align="end"
                        sideOffset={4}
                    >
                        <DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-2 px-2 py-2 text-left text-sm">
                                <Avatar className="h-8 w-8 rounded-lg">
                                    <AvatarImage src={user?.photoURL} alt={displayName} />
                                    <AvatarFallback className="rounded-lg bg-primary/10 text-primary text-xs font-bold">
                                        {initials || "SB"}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-semibold">{displayName}</span>
                                    <div className="flex items-center gap-1.5">
                                        <span className="truncate text-xs text-muted-foreground">{displayEmail}</span>
                                        <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase tracking-wider shrink-0 ${
                                            user?.role === "admin"
                                                ? "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                                                : "bg-primary/10 text-primary"
                                        }`}>
                                            {user?.role || "student"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => {
                                handleLogout("/");
                            }}
                            className="text-destructive focus:text-destructive cursor-pointer"
                        >
                            <LogOut className="size-4 mr-2" />
                            Sign Out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
