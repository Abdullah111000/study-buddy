"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
    Menu,
    X,
    BookOpen,
    Home as HomeIcon,
    Sparkles,
    Mail,
    ArrowRight,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { useAuthContext } from "@/context/Auth";

const Header = () => {
    const pathname = usePathname();
    const { isAuth, handleLogout } = useAuthContext();

    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 15);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const navItems = [
        { label: "Home", href: "/", icon: HomeIcon },
        { label: "About", href: "/about", icon: Sparkles },
        { label: "Contact", href: "/contact", icon: Mail },
    ];

    const toggleMenu = () => setIsOpen((prev) => !prev);
    const closeMenu = () => setIsOpen(false);

    return (
        <header
            className={`sticky top-0 z-50 transition-all duration-300 ${
                scrolled
                    ? "bg-background/85 backdrop-blur-xl border-b border-border/70 shadow-sm shadow-primary/5 py-3"
                    : "bg-transparent py-4"
            }`}
        >
            <div className="container mx-auto px-4 flex justify-between items-center">
                {/* Brand Logo */}
                <Link href="/" className="flex items-center gap-2.5 group no-underline">
                    <div className="relative">
                        <div className="bg-gradient-to-br from-primary to-primary/75 text-primary-foreground flex size-9 items-center justify-center rounded-xl shadow-md shadow-primary/25 group-hover:shadow-primary/40 transition-all duration-300">
                            <BookOpen className="size-5" />
                        </div>
                        <div className="absolute -inset-1 bg-gradient-to-br from-primary to-accent rounded-xl opacity-0 group-hover:opacity-20 blur-md transition-opacity duration-300" />
                    </div>
                    <span className="text-xl font-bold tracking-tight gradient-text">
                        Study Buddy
                    </span>
                </Link>

                {/* ═══════════════════════════════════════════════
                    CENTER NAV: Sleek Floating Glass Capsule Menu
                   ═══════════════════════════════════════════════ */}
                <nav className="hidden md:flex items-center p-1 rounded-full border border-border/80 bg-background/80 dark:bg-card/70 backdrop-blur-xl shadow-xs shadow-primary/5">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`relative flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full no-underline transition-all duration-200 ${
                                    isActive
                                        ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                                        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                                }`}
                            >
                                <Icon className={`size-3.5 ${isActive ? "text-primary-foreground" : "text-muted-foreground/80"}`} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Right Actions */}
                <div className="flex items-center gap-2.5">
                    {!isAuth ? (
                        <>
                            <Link
                                href="/auth/login"
                                className="hidden md:inline-flex items-center px-4 py-2 text-xs font-semibold text-foreground/80 hover:text-foreground rounded-xl hover:bg-muted/60 border border-transparent hover:border-border/60 transition-all duration-200 no-underline"
                            >
                                Log In
                            </Link>
                            <Link
                                href="/auth/register"
                                className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-primary-foreground bg-gradient-to-r from-primary to-primary/85 hover:from-primary/95 hover:to-primary/75 rounded-xl shadow-md shadow-primary/20 hover:shadow-primary/35 transition-all duration-200 no-underline"
                            >
                                <span>Get Started</span>
                                <ArrowRight className="size-3" />
                            </Link>
                        </>
                    ) : (
                        <div className="hidden md:flex items-center gap-2">
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-primary-foreground bg-primary hover:bg-primary/90 rounded-xl shadow-md shadow-primary/20 no-underline transition-all"
                            >
                                <span>Dashboard</span>
                                <ArrowRight className="size-3" />
                            </Link>
                            <button
                                className="inline-flex items-center px-3.5 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground border border-border/80 hover:border-primary/20 rounded-xl transition-all duration-200 cursor-pointer"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </div>
                    )}

                    <ThemeToggle />

                    {/* Mobile Hamburger */}
                    <button
                        onClick={toggleMenu}
                        className="md:hidden p-2 rounded-xl border border-border/80 hover:bg-muted/50 transition-colors"
                        aria-label="Toggle navigation menu"
                    >
                        {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile Dropdown Menu */}
            <div
                className={`md:hidden overflow-hidden transition-all duration-300 ${
                    isOpen ? "max-h-96 opacity-100 mt-2" : "max-h-0 opacity-0"
                }`}
            >
                <div className="container mx-auto px-4">
                    <div className="bg-card/95 backdrop-blur-2xl border border-border/80 rounded-2xl p-4 shadow-xl space-y-2">
                        <nav className="flex flex-col gap-1">
                            {navItems.map((item) => {
                                const isActive = pathname === item.href;
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={closeMenu}
                                        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold no-underline transition-all ${
                                            isActive
                                                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                                                : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                                        }`}
                                    >
                                        <Icon className="size-4" />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </nav>

                        <div className="border-t border-border/60 my-2 pt-2" />

                        {!isAuth ? (
                            <div className="flex flex-col gap-2">
                                <Link
                                    href="/auth/login"
                                    onClick={closeMenu}
                                    className="px-4 py-2.5 text-xs font-semibold text-center text-foreground border border-border/80 rounded-xl hover:bg-muted/60 no-underline transition-all"
                                >
                                    Log In
                                </Link>
                                <Link
                                    href="/auth/register"
                                    onClick={closeMenu}
                                    className="px-4 py-2.5 text-xs font-semibold text-center text-primary-foreground bg-gradient-to-r from-primary to-primary/85 rounded-xl shadow-md shadow-primary/20 no-underline transition-all"
                                >
                                    Get Started
                                </Link>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2">
                                <Link
                                    href="/dashboard"
                                    onClick={closeMenu}
                                    className="px-4 py-2.5 text-xs font-semibold text-center text-primary-foreground bg-primary rounded-xl shadow-md no-underline transition-all"
                                >
                                    Go to Dashboard
                                </Link>
                                <button
                                    onClick={() => {
                                        handleLogout();
                                        closeMenu();
                                    }}
                                    className="w-full px-4 py-2.5 text-xs font-semibold text-center text-muted-foreground hover:text-foreground rounded-xl border border-border/80 transition-all cursor-pointer"
                                >
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
