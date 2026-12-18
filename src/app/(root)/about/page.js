"use client";

import {
    BookOpen, Target, Users, Heart,
    Shield, Zap, GraduationCap, Clock,
    CheckCircle2, Lightbulb
} from "lucide-react";

const About = () => {
    return (
        <main className="grow">
            {/* Hero */}
            <section className="relative overflow-hidden py-24">
                <div className="absolute inset-0 -z-10">
                    <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-float" />
                    <div className="absolute bottom-10 right-20 w-96 h-96 bg-accent/8 rounded-full blur-3xl animate-float-delayed" />
                </div>

                <div className="container mx-auto px-4 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-sm font-medium text-primary mb-6">
                        <Heart className="size-4" />
                        Our Story
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
                        Built <span className="gradient-text">by students,</span>
                        <br />for students
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                        Study Buddy was born from a simple frustration — too many deadlines scattered across notebooks, WhatsApp groups, and university portals. We built the tool we wished we had.
                    </p>
                </div>
            </section>

            {/* Problem & Solution */}
            <section className="py-20 bg-muted/30">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
                        {/* Problem */}
                        <div className="p-8 rounded-2xl bg-red-50 dark:bg-red-500/5 border border-red-100 dark:border-red-500/10">
                            <div className="inline-flex p-3 rounded-xl bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 mb-5">
                                <Target className="size-5" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-red-700 dark:text-red-400">The Problem</h3>
                            <p className="text-sm text-red-600/80 dark:text-red-300/70 leading-relaxed">
                                Students forget deadlines because academic work is spread across notebooks, messaging apps, portals, or just memory. Missing a deadline means lost marks, stress, and anxiety.
                            </p>
                        </div>

                        {/* Solution */}
                        <div className="p-8 rounded-2xl bg-green-50 dark:bg-green-500/5 border border-green-100 dark:border-green-500/10">
                            <div className="inline-flex p-3 rounded-xl bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400 mb-5">
                                <Lightbulb className="size-5" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-green-700 dark:text-green-400">Our Solution</h3>
                            <p className="text-sm text-green-600/80 dark:text-green-300/70 leading-relaxed">
                                Study Buddy keeps all your deadlines in one personal dashboard and proactively reminds you 24 hours before every due date. One place, zero missed deadlines.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mission & Values */}
            <section className="py-24">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-2xl mx-auto mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                            What we <span className="gradient-text">believe in</span>
                        </h2>
                        <p className="text-muted-foreground">
                            Our values guide every feature we build and every decision we make.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                        {[
                            {
                                icon: Shield,
                                title: "Privacy First",
                                description: "Your academic data is personal. Strict account privacy ensures every student's records stay private.",
                                gradient: "from-blue-500 to-indigo-600",
                            },
                            {
                                icon: Zap,
                                title: "Simplicity",
                                description: "No bloat, no complexity. Just a clean, fast tool that helps you stay organized without learning curves.",
                                gradient: "from-amber-500 to-orange-600",
                            },
                            {
                                icon: Users,
                                title: "Student First",
                                description: "Every feature is designed around the real workflow of a university student. We understand your life.",
                                gradient: "from-green-500 to-emerald-600",
                            },
                        ].map((value, i) => (
                            <div key={i} className="text-center p-8 rounded-2xl bg-card border border-border hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
                                <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${value.gradient} text-white shadow-lg mb-5`}>
                                    <value.icon className="size-6" />
                                </div>
                                <h3 className="text-lg font-semibold mb-2">{value.title}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">{value.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Key Objectives */}
            <section className="py-24 bg-muted/30">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-2xl mx-auto mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                            Project <span className="gradient-text">Objectives</span>
                        </h2>
                        <p className="text-muted-foreground">
                            Study Buddy is designed with clear goals to maximize student productivity.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
                        {[
                            { icon: GraduationCap, text: "Student registration, login, logout and password reset" },
                            { icon: BookOpen, text: "Create, view, edit and delete assignments, quizzes, projects and proposals" },
                            { icon: Clock, text: "Save title, category, subject, description, due date/time and status" },
                            { icon: Target, text: "Show upcoming, completed and overdue tasks in real-time" },
                            { icon: CheckCircle2, text: "Create smart reminders 24 hours before each deadline" },
                            { icon: Shield, text: "Keep every student's records private and secure" },
                        ].map((obj, i) => (
                            <div key={i} className="flex items-start gap-4 p-5 rounded-xl bg-card border border-border hover:border-primary/20 transition-colors">
                                <div className="flex-shrink-0 p-2.5 rounded-lg bg-primary/10 text-primary">
                                    <obj.icon className="size-4" />
                                </div>
                                <p className="text-sm leading-relaxed">{obj.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

        </main>
    )
}

export default About
