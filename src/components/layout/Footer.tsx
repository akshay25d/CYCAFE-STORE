import Link from "next/link";
import { ShieldCheck, Globe, Mail, ArrowUpRight } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { BrandLogo } from "./BrandLogo";

const STORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/apps", label: "All Apps" },
  { href: "/categories", label: "Categories" },
  { href: "/search", label: "Search Store" },
  { href: "/account", label: "Saved & History" },
];

const SUPPORT_LINKS = [
  { href: "/about", label: "About Cycafe Store" },
  { href: "/about#faq", label: "Install Guide & FAQ" },
  { href: "/about#contact", label: "Contact Support" },
  { href: "/admin", label: "Admin Console" },
];

const PLATFORM_LINKS = [
  { href: "/apps?platform=windows", label: "Windows Apps" },
  { href: "/apps?platform=android", label: "Android APKs" },
  { href: "/apps?platform=web", label: "Web Apps" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <BrandLogo size="md" showTagline href="/" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--text-muted)]">
              Curated multi-platform software marketplace at{" "}
              <span className="font-medium text-[var(--text-secondary)]">
                {BRAND.domain}
              </span>
              . Verified builds, transparent release notes, and SHA-256 checksums for every installer.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              SHA-256 Verified Downloads
            </div>
          </div>

          {/* Store Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--text-primary)] uppercase">
              Store
            </h3>
            <ul className="mt-4 space-y-2.5">
              {STORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platforms */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--text-primary)] uppercase">
              Platforms
            </h3>
            <ul className="mt-4 space-y-2.5">
              {PLATFORM_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Admin */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--text-primary)] uppercase">
              Support & Trust
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1 text-sm text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
                  >
                    <span>{link.label}</span>
                    {link.href === "/admin" && (
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                    )}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-blue-400" />
                {BRAND.domain}
              </span>
              <a
                href={`mailto:${BRAND.supportEmail}`}
                className="inline-flex items-center gap-1.5 transition hover:text-[var(--text-primary)]"
              >
                <Mail className="h-3.5 w-3.5 text-violet-400" />
                {BRAND.supportEmail}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row">
          <p className="font-medium text-[var(--text-secondary)]">
            {BRAND.footerTagline}
          </p>
          <p>© {year} {BRAND.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
