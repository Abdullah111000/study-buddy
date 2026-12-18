"use client";

import Link from "next/link";
import HeroShowcase from "@/components/root/HeroShowcase";
import {
    BookOpen, Clock, CheckCircle2, Bell, Shield, Zap,
    ArrowRight, Calendar, ListChecks, GraduationCap,
    Target, Sparkles, ChevronRight
} from "lucide-react";

const Home = () => {
    return (
        <main className="grow">
            {/* ═══════════════════════════════════════
                HERO SECTION
            ═══════════════════════════════════════ */}
            <section className="relative overflow-hidden">
                {/* Background decorations */}
                <div className="absolute inset-0 -z-10">
                    <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-float" />
                    <div className="absolute top-40 right-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float-delayed" />
                    <div className="absolute -bottom-20 left-1/3 w-80 h-80 bg-primary/5 rounded-full blur-3xl animate-float-slow" />
                    {/* Grid pattern */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(0.45_0.18_265/0.03)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.45_0.18_265/0.03)_1px,transparent_1px)] bg-[size:4rem_4rem]" />
                </div>

                <div className="container mx-auto px-4 pt-20 pb-28">
                    <div className="max-w-4xl mx-auto text-center">
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-sm font-medium text-primary mb-8">
                            <Sparkles className="size-4" />
                            <span>Smart Academic Task Manager</span>
                            <ChevronRight className="size-3.5" />
                        </div>

                        {/* Heading */}
                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
                            Never Miss a{" "}
                            <span className="gradient-text">Deadline</span>{" "}
                            Again
                        </h1>

                        {/* Subheading */}
                        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-10">
                            Study Buddy keeps all your assignments, quizzes, projects and proposals organized in one beautiful dashboard — with smart reminders 24 hours before every deadline.
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                href="/auth/register"
                                className="group flex items-center gap-2 px-8 py-4 text-base font-semibold text-primary-foreground bg-gradient-to-r from-primary to-primary/80 rounded-2xl shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all duration-300 hover:scale-[1.02]"
                            >
                                Start for Free
                                <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link
                                href="#features"
                                className="flex items-center gap-2 px-8 py-4 text-base font-semibold text-foreground border border-border hover:border-primary/30 rounded-2xl hover:bg-primary/5 transition-all duration-200"
                            >
                                See Features
                            </Link>
                        </div>

                        {/* Key Highlights */}
                        <div className="mt-12 flex items-center justify-center gap-x-6 gap-y-3 flex-wrap text-xs font-medium text-muted-foreground">
                            <span className="inline-flex items-center gap-2">
                                <Clock className="size-4 text-primary" />
                                <span>24h early reminders</span>
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <Shield className="size-4 text-primary" />
                                <span>Private student accounts</span>
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <GraduationCap className="size-4 text-primary" />
                                <span>Built for university coursework</span>
                            </span>
                        </div>
                    </div>

                    {/* Interactive Platform Showcase */}
                    <HeroShowcase />
                </div>
            </section>

            {/* ═══════════════════════════════════════
                FEATURES SECTION
            ═══════════════════════════════════════ */}
            <section id="features" className="py-28 bg-muted/30">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-2xl mx-auto mb-16">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-sm font-medium text-primary mb-6">
                            <Zap className="size-4" />
                            Features
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                            Everything you need to{" "}
                            <span className="gradient-text">stay on track</span>
                        </h2>
                        <p className="text-muted-foreground leading-relaxed">
                            Study Buddy is designed specifically for students, with every feature crafted to keep your academic life organized and stress-free.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            {
                                icon: ListChecks,
                                title: "Task Management",
                                description: "Create, edit, and organize assignments, quizzes, projects and proposals. Keep everything in one place.",
                                gradient: "from-blue-500 to-indigo-600"
                            },
                            {
                                icon: Bell,
                                title: "Smart Reminders",
                                description: "Automatic notifications 24 hours before every deadline. Never be caught off guard again.",
                                gradient: "from-amber-500 to-orange-600"
                            },
                            {
                                icon: Calendar,
                                title: "Deadline Tracking",
                                description: "See upcoming, completed and overdue tasks at a glance. Your academic timeline, beautifully organized.",
                                gradient: "from-green-500 to-emerald-600"
                            },
                            {
                                icon: Shield,
                                title: "Private & Secure",
                                description: "Your data is yours alone. Account-level privacy ensures no one else can see your tasks.",
                                gradient: "from-purple-500 to-violet-600"
                            },
                            {
                                icon: GraduationCap,
                                title: "Student Focused",
                                description: "Built specifically for academic life — categories for assignments, quizzes, projects and proposals.",
                                gradient: "from-pink-500 to-rose-600"
                            },
                            {
                                icon: Zap,
                                title: "Lightning Fast",
                                description: "Designed for smooth, responsive performance so your tasks load instantly every time.",
                                gradient: "from-cyan-500 to-blue-600"
                            },
                        ].map((feature, i) => (
                            <div
                                key={i}
                                className="group relative p-7 rounded-2xl bg-card border border-border hover:border-primary/20 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1"
                            >
                                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.gradient} text-white shadow-lg mb-5`}>
                                    <feature.icon className="size-5" />
                                </div>
                                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════
                HOW IT WORKS
            ═══════════════════════════════════════ */}
            <section id="how-it-works" className="py-28">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-2xl mx-auto mb-16">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/20 dark:border-amber-400/30 text-sm font-semibold text-amber-600 dark:text-amber-400 mb-6">
                            <Target className="size-4 text-amber-600 dark:text-amber-400" />
                            <span>How it Works</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                            Get started in{" "}
                            <span className="gradient-text">3 simple steps</span>
                        </h2>
                        <p className="text-muted-foreground leading-relaxed">
                            From sign-up to staying organized — it only takes a minute to get your academic life on track.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {[
                            {
                                step: "01",
                                title: "Create your Account",
                                description: "Sign up with your email in seconds. Your personal workspace is ready instantly.",
                                icon: GraduationCap,
                            },
                            {
                                step: "02",
                                title: "Add your Tasks",
                                description: "Enter your assignments, quizzes, projects with due dates. Categorize them your way.",
                                icon: ListChecks,
                            },
                            {
                                step: "03",
                                title: "Stay on Track",
                                description: "Get reminders before deadlines, track progress, and never miss a submission again.",
                                icon: CheckCircle2,
                            },
                        ].map((item, i) => (
                            <div key={i} className="relative text-center">
                                {/* Connector line */}
                                {i < 2 && (
                                    <div className="hidden md:block absolute top-14 left-[60%] w-[80%] border-t-2 border-dashed border-border" />
                                )}
                                <div className="relative z-10">
                                    <div className="inline-flex items-center justify-center w-28 h-28 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/10 mb-6">
                                        <item.icon className="size-10 text-primary" />
                                    </div>
                                    <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold -mt-4 mb-4">
                                        {item.step}
                                    </div>
                                    <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                                    <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">{item.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════
                CATEGORIES
            ═══════════════════════════════════════ */}
            <section className="py-28 bg-muted/30">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-2xl mx-auto mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                            Organize by{" "}
                            <span className="gradient-text">category</span>
                        </h2>
                        <p className="text-muted-foreground">
                            Study Buddy supports all types of academic work, neatly categorized for you.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-5 max-w-4xl mx-auto">
                        {[
                            { name: "Assignments", icon: BookOpen, count: "Track all", color: "from-blue-500 to-indigo-500" },
                            { name: "Quizzes", icon: Zap, count: "Never miss", color: "from-amber-500 to-orange-500" },
                            { name: "Projects", icon: Target, count: "Manage", color: "from-green-500 to-emerald-500" },
                            { name: "Proposals", icon: Sparkles, count: "Organize", color: "from-purple-500 to-violet-500" },
                        ].map((cat, i) => (
                            <div key={i} className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/20 text-center hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1 cursor-default">
                                <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${cat.color} text-white shadow-lg mb-4 group-hover:scale-110 transition-transform duration-300`}>
                                    <cat.icon className="size-7" />
                                </div>
                                <h3 className="font-semibold mb-1">{cat.name}</h3>
                                <p className="text-xs text-muted-foreground">{cat.count}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════
                CTA SECTION
            ═══════════════════════════════════════ */}
            <section className="py-28">
                <div className="container mx-auto px-4">
                    <div className="relative max-w-4xl mx-auto">
                        {/* Background glow */}
                        <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-accent/10 to-primary/20 rounded-3xl blur-2xl" />

                        <div className="relative bg-gradient-to-br from-primary to-primary/80 rounded-3xl p-10 sm:p-16 text-center shadow-2xl shadow-primary/25 overflow-hidden">
                            {/* Decorative circles */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

                            <div className="relative z-10">
                                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                                    Ready to ace your deadlines?
                                </h2>
                                <p className="text-white/80 text-lg max-w-lg mx-auto mb-8">
                                    Join thousands of students who never miss a deadline. It&apos;s free, fast, and built just for you.
                                </p>
                                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                                    <Link
                                        href="/auth/register"
                                        className="group flex items-center gap-2 px-8 py-4 text-base font-semibold text-primary bg-white hover:bg-white/90 rounded-2xl shadow-xl transition-all duration-300 hover:scale-[1.02]"
                                    >
                                        Get Started Free
                                        <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                                    </Link>
                                    <Link
                                        href="/auth/login"
                                        className="flex items-center gap-2 px-8 py-4 text-base font-semibold text-white/90 hover:text-white border border-white/20 hover:border-white/40 rounded-2xl transition-all duration-200"
                                    >
                                        Sign In
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    )
}

export default Home
