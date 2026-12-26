import type { Metadata } from "next";
import { FileCheck2, ShieldCheck, Sparkles, Scale } from "lucide-react";
import { AboutClient } from "@/components/store/AboutClient";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About, Help & Contact",
  description:
    "Learn about Cycafe Store (cycafe.in), our malware-scanning and redistribution policies, FAQs, and contact form.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-[#08122b] via-[#0d193a] to-[#1a1040] p-8 text-white shadow-2xl sm:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-blue-500/25 blur-3xl"
        />
        <div className="relative max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-200">
            <Sparkles className="h-3.5 w-3.5" />
            {BRAND.domain}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            About {BRAND.name}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            {BRAND.name} is a curated multi-platform application marketplace replacing{" "}
            {BRAND.domain} with one clean, trustworthy home for discovering Windows
            installers, Android APKs, and instant Web Apps.
          </p>
        </div>
      </section>

      {/* Policy Pillars */}
      <section className="grid gap-5 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: "Malware & Integrity Policy",
            description:
              "Every uploaded binary is restricted by file type, size, and MIME validation. Releases include SHA-256 checksums so visitors can verify downloads independently before running them.",
            color: "text-emerald-400",
          },
          {
            icon: FileCheck2,
            title: "Honest Software Delivery",
            description:
              "A website cannot silently install native software. Downloads are delivered directly to your browser with clear platform-specific installation steps and version rollback history.",
            color: "text-blue-400",
          },
          {
            icon: Scale,
            title: "Redistribution & Attribution",
            description:
              "We only publish software built by Cycafe Labs or licensed for redistribution. Any third-party listing is clearly badged with a link back to its official source.",
            color: "text-violet-400",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
            >
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white/5">
                <Icon className={`h-5 w-5 ${item.color}`} />
              </div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                {item.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* FAQ + Contact Form */}
      <AboutClient />
    </div>
  );
}
