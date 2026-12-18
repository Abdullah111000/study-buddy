"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const ThemeToggle = () => {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    if (!mounted) return null;

    return (
        <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="relative p-2.5 rounded-xl border border-border hover:border-primary/20 hover:bg-primary/5 transition-all duration-200 group"
            aria-label="Toggle Theme"
        >
            {theme === "light" ? (
                <Moon className="h-4.5 w-4.5 text-muted-foreground group-hover:text-foreground transition-colors" />
            ) : (
                <Sun className="h-4.5 w-4.5 text-amber-400 group-hover:text-amber-300 transition-colors" />
            )}
        </button>
    );
}

export default ThemeToggle
