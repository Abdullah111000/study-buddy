"use client";

import { useState } from "react";
import {
  Mail,
  MapPin,
  Phone,
  Send,
  MessageSquare,
  Clock,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { getEmailError, getNameError, showToast } from "@/lib/global";
import { cn } from "@/lib/utils";

const initialState = { name: "", email: "", subject: "", message: "" };

const faqItems = [
  {
    q: "Is Study Buddy free to use?",
    a: "Yes. Students can sign up and manage assignments, quizzes, projects, and proposals completely free.",
  },
  {
    q: "How do reminders work?",
    a: "Study Buddy automatically generates an in-app notification 24 hours before each upcoming task deadline.",
  },
  {
    q: "Is my data private?",
    a: "Yes. Your tasks and deadlines stay strictly private to your own account.",
  },
];

const Contact = () => {
  const [state, setState] = useState(initialState);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setState((s) => ({ ...s, [name]: value }));
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const handleBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
  };

  const nameError = getNameError(state.name);
  const emailError = getEmailError(state.email);
  const messageError = !state.message.trim()
    ? "Please enter your message."
    : state.message.trim().length < 10
    ? "Message must be at least 10 characters."
    : "";

  const showNameError = (touched.name || submitted) && Boolean(nameError);
  const showEmailError = (touched.email || submitted) && Boolean(emailError);
  const showMessageError =
    (touched.message || submitted) && Boolean(messageError);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);

    if (nameError) return showToast(nameError, "error");
    if (emailError) return showToast(emailError, "error");
    if (messageError) return showToast(messageError, "error");

    setIsProcessing(true);
    setTimeout(() => {
      showToast(
        "Message sent successfully. We'll get back to you soon.",
        "success"
      );
      setState(initialState);
      setTouched({});
      setSubmitted(false);
      setIsProcessing(false);
    }, 1000);
  };

  return (
    <main className="grow">
      {/* Hero */}
      <section className="relative overflow-hidden py-24">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-10 left-20 w-96 h-96 bg-accent/8 rounded-full blur-3xl animate-float-delayed" />
        </div>

        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-sm font-medium text-primary mb-6">
            <MessageSquare className="size-4" />
            Get in Touch
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
            We&apos;d love to{" "}
            <span className="gradient-text">hear from you</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Have a question, suggestion, or feedback? Drop us a message and
            we&apos;ll get back to you as soon as possible.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="pb-28">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-5 gap-10 max-w-6xl mx-auto">
            {/* Contact Info */}
            <div className="lg:col-span-2 space-y-6">
              {[
                {
                  icon: Mail,
                  title: "Email us",
                  info: "support@studybuddy.app",
                  sub: "We reply within 24 hours",
                  gradient: "from-blue-500 to-indigo-600",
                },
                {
                  icon: MapPin,
                  title: "Visit us",
                  info: "Sialkot, Pakistan",
                  sub: "University of Management and Technology (UMT)",
                  gradient: "from-green-500 to-emerald-600",
                },
                {
                  icon: Phone,
                  title: "Call us",
                  info: "+92 300 1234567",
                  sub: "Mon–Fri, 9am–5pm PKT",
                  gradient: "from-amber-500 to-orange-600",
                },
              ].map((contact, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 p-5 rounded-2xl bg-card border border-border hover:border-primary/20 hover:shadow-lg transition-all duration-300"
                >
                  <div
                    className={`flex-shrink-0 p-3 rounded-xl bg-gradient-to-br ${contact.gradient} text-white shadow-lg`}
                  >
                    <contact.icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">
                      {contact.title}
                    </h3>
                    <p className="text-sm">{contact.info}</p>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Clock className="size-3" />
                      {contact.sub}
                    </p>
                  </div>
                </div>
              ))}

              {/* FAQ Accordion */}
              <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10">
                <h4 className="font-semibold text-sm mb-3 text-primary">
                  Quick FAQ
                </h4>
                <div className="space-y-2">
                  {faqItems.map((item, i) => {
                    const isOpen = openFaq === i;
                    return (
                      <div
                        key={item.q}
                        className="rounded-xl bg-background/60 border border-border/60 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? -1 : i)}
                          className="flex items-center justify-between gap-2 text-sm font-medium text-foreground w-full text-left px-3.5 py-2.5"
                        >
                          <span>{item.q}</span>
                          <ChevronDown
                            className={cn(
                              "size-4 shrink-0 text-primary transition-transform",
                              isOpen && "rotate-180"
                            )}
                          />
                        </button>
                        {isOpen && (
                          <p className="text-xs text-muted-foreground leading-relaxed px-3.5 pb-3">
                            {item.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-3">
              <div className="p-8 sm:p-10 rounded-2xl bg-card border border-border shadow-xl shadow-primary/5">
                <h2 className="text-2xl font-bold mb-2">Send us a message</h2>
                <p className="text-sm text-muted-foreground mb-8">
                  Fill in the form below and we&apos;ll respond within 24 hours.
                </p>

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="name"
                        className="block text-sm font-medium"
                      >
                        Full Name
                      </label>
                      <Input
                        type="text"
                        id="name"
                        name="name"
                        aria-invalid={showNameError}
                        placeholder="Your full name"
                        value={state.name}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={cn(
                          "rounded-xl",
                          showNameError &&
                            "border-rose-500 focus-visible:ring-rose-500/30"
                        )}
                      />
                      {showNameError && (
                        <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                          <AlertCircle className="size-3.5 shrink-0" />
                          <span>{nameError}</span>
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium"
                      >
                        Email
                      </label>
                      <Input
                        type="email"
                        id="email"
                        name="email"
                        aria-invalid={showEmailError}
                        placeholder="you@gmail.com"
                        value={state.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={cn(
                          "rounded-xl",
                          showEmailError &&
                            "border-rose-500 focus-visible:ring-rose-500/30"
                        )}
                      />
                      {showEmailError && (
                        <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                          <AlertCircle className="size-3.5 shrink-0" />
                          <span>{emailError}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="subject"
                      className="block text-sm font-medium"
                    >
                      Subject
                    </label>
                    <Input
                      type="text"
                      id="subject"
                      name="subject"
                      placeholder="What's this about?"
                      value={state.subject}
                      onChange={handleChange}
                      className="rounded-xl"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="message"
                      className="block text-sm font-medium"
                    >
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      aria-invalid={showMessageError}
                      placeholder="Tell us how we can help..."
                      value={state.message}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={cn(
                        "flex w-full rounded-xl border bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none",
                        showMessageError
                          ? "border-rose-500 focus-visible:ring-rose-500/30"
                          : "border-input focus-visible:ring-ring"
                      )}
                    />
                    {showMessageError && (
                      <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                        <AlertCircle className="size-3.5 shrink-0" />
                        <span>{messageError}</span>
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-6 rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg shadow-primary/25 hover:shadow-primary/40 text-base font-semibold transition-all duration-300"
                  >
                    {isProcessing ? (
                      <Spinner />
                    ) : (
                      <Send className="size-4 mr-2" />
                    )}
                    {isProcessing ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Contact;
