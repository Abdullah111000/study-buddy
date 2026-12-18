import Link from "next/link";
import { BookOpen, Mail, MapPin, ArrowUpRight } from "lucide-react";

const Footer = () => {
    const navigationLinks = [
        { label: "Home", href: "/" },
        { label: "Features", href: "/#features" },
        { label: "How it Works", href: "/#how-it-works" },
        { label: "About", href: "/about" },
    ];

    return (
        <footer className="border-t border-border/80 bg-muted/25">
            {/* Main Footer */}
            <div className="container mx-auto px-4 py-14">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
                    {/* Brand Info */}
                    <div className="md:col-span-5 space-y-5">
                        <Link href="/" className="inline-flex items-center gap-2.5">
                            <div className="bg-gradient-to-br from-primary to-primary/75 text-primary-foreground flex size-9 items-center justify-center rounded-xl shadow-md shadow-primary/20">
                                <BookOpen className="size-5" />
                            </div>
                            <span className="text-xl font-bold tracking-tight gradient-text">
                                Study Buddy
                            </span>
                        </Link>
                        <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                            A focused academic task manager for organizing assignments, quizzes, projects, and proposals with timely 24-hour reminders.
                        </p>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                            <a
                                href="mailto:support@studybuddy.app"
                                className="inline-flex items-center gap-2 hover:text-foreground transition-colors"
                            >
                                <Mail className="size-3.5 text-primary" />
                                <span>support@studybuddy.app</span>
                            </a>
                            <span className="inline-flex items-center gap-2">
                                <MapPin className="size-3.5 text-primary" />
                                <span>Sialkot, Pakistan</span>
                            </span>
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="md:col-span-3">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground mb-4">
                            Quick Links
                        </h4>
                        <ul className="space-y-2.5">
                            {navigationLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Working Contact Card */}
                    <div className="md:col-span-4">
                        <div className="rounded-2xl border border-border/80 bg-card/70 p-6 space-y-3">
                            <h4 className="text-sm font-semibold text-foreground">
                                Need help or have feedback?
                            </h4>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Reach out with questions about your account, deadlines, or suggestions. We usually respond within 24 hours.
                            </p>
                            <Link
                                href="/contact"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
                            >
                                <span>Contact Us</span>
                                <ArrowUpRight className="size-3.5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-border/70">
                <div className="container mx-auto px-4 py-5 flex flex-col sm:flex-row justify-between items-center gap-2">
                    <p className="text-xs text-muted-foreground">
                        &copy; {new Date().getFullYear()} Study Buddy. All rights reserved.
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Academic Task &amp; Deadline Management Platform
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
