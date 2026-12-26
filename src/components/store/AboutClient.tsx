"use client";

import React, { useState } from "react";
import { ChevronDown, Mail, Send, CheckCircle2 } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "Do I need an account to download apps from Cycafe Store?",
    a: "No. Browsing, searching, and downloading are completely open without signing up. Wishlist and recent downloads are saved locally in your browser in MVP mode.",
  },
  {
    q: "Can Cycafe Store automatically install apps on my device?",
    a: "No — for security reasons, web browsers never allow websites to silently install native software. We deliver the installer directly so you can review its SHA-256 checksum and install it yourself.",
  },
  {
    q: "How do I verify that a downloaded installer hasn't been tampered with?",
    a: "Every native release on Cycafe Store shows its SHA-256 checksum on both the app details and download pages, along with ready-to-copy Windows (certutil) and Linux/macOS (sha256sum) commands.",
  },
  {
    q: "Are all listed apps built by Cycafe?",
    a: "No. Alongside first-party Cycafe Labs utilities, we may list authorized third-party or sample demo entries. Every third-party app is clearly labeled with a link back to its official source.",
  },
  {
    q: "How can I submit my own application or report an issue?",
    a: "Use the Contact / Submit App form right below and select the appropriate topic. Our team reviews every submission and report before taking action.",
  },
];

export function AboutClient() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<"support" | "report" | "submission" | "feedback">("support");
  const [appSlug, setAppSlug] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          app_slug: appSlug.trim() || undefined,
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to send message.");
      }

      setResult({
        type: "success",
        text: "Message received! Thank you for reaching out to the Cycafe Store team.",
      });
      setName("");
      setEmail("");
      setTopic("support");
      setAppSlug("");
      setMessage("");
    } catch (err) {
      setResult({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Could not submit your message. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* FAQ Accordion */}
      <section id="faq" className="lg:col-span-6">
        <h2 className="mb-4 text-xl font-bold text-slate-900 dark:text-white">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/60"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-50 dark:text-white dark:hover:bg-white/5"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-blue-500 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-white/5 dark:text-slate-300">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact / Report / Submit App Form */}
      <section id="contact" className="lg:col-span-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/60">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-blue-500" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Contact / Report / Submit App
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Have feedback, a broken download report, or an app you want featured
            on cycafe.in? Send us a note below.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-topic"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) =>
                    setTopic(
                      e.target.value as
                        | "support"
                        | "report"
                        | "submission"
                        | "feedback"
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
                >
                  <option value="support">General Support</option>
                  <option value="submission">Submit an App</option>
                  <option value="report">Report an App / Issue</option>
                  <option value="feedback">Feedback & Suggestions</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-slug"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  App Slug (Optional)
                </label>
                <input
                  id="contact-slug"
                  type="text"
                  maxLength={80}
                  value={appSlug}
                  onChange={(e) => setAppSlug(e.target.value)}
                  placeholder="e.g. cycafe-qr-studio"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Message *
              </label>
              <textarea
                id="contact-message"
                required
                minLength={10}
                maxLength={2500}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help or share details about your app..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-slate-950/60 dark:text-white"
              />
            </div>

            {result && (
              <div
                className={`flex items-start gap-2 rounded-xl px-4 py-3 text-xs font-medium ${
                  result.type === "success"
                    ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                }`}
              >
                {result.type === "success" && (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{result.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
