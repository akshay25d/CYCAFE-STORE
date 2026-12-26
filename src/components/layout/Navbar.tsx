"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useStoreClient } from "@/components/providers/StoreClientProvider";
import { cn } from "@/lib/format";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/apps", label: "Apps" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { wishlist } = useStoreClient();

  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    if (href === "/apps") return pathname === "/apps" || pathname.startsWith("/app/");
    if (href === "/categories") {
      return pathname === "/categories" || pathname.startsWith("/category/");
    }
    return pathname.startsWith(href);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/search");
    } else {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
    setDrawerOpen(false);
  }

  const wishlistCount = mounted ? wishlist.length : 0;

  return (
    <header className="glass-nav sticky top-0 z-50 w-full">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex shrink-0 items-center gap-6">
          <BrandLogo size="md" href="/" />

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-[var(--bg-pill)] text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {link.label}
                  {active && (
                    <span className="absolute right-3 bottom-1 left-3 h-0.5 rounded-full bg-gradient-to-r from-blue-500 to-violet-500" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Desktop Search */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Search applications"
          className="hidden max-w-sm flex-1 items-center lg:flex"
        >
          <div className="relative w-full">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search apps, games, tools..."
              aria-label="Search apps"
              className="input-surface h-10 w-full rounded-full pr-4 pl-10 text-sm"
            />
          </div>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Compact Search Icon for tablets */}
          <Link
            href="/search"
            aria-label="Search apps"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] lg:hidden"
          >
            <Search className="h-4 w-4" />
          </Link>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={mounted && theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            title={mounted && theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {mounted && theme === "light" ? (
              <Moon className="h-4 w-4 text-indigo-600" />
            ) : (
              <Sun className="h-4 w-4 text-amber-400" />
            )}
          </button>

          {/* Wishlist / Account Link */}
          <Link
            href="/account"
            aria-label={`Saved apps and account (${wishlistCount} saved)`}
            className={cn(
              "relative inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-sm font-medium transition sm:px-3",
              pathname.startsWith("/account")
                ? "border-[var(--border-strong)] bg-[var(--bg-pill)] text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            )}
          >
            <Heart
              className={cn(
                "h-4 w-4",
                wishlistCount > 0 ? "fill-rose-500 text-rose-500" : ""
              )}
            />
            <span className="hidden sm:inline">Saved</span>
            {wishlistCount > 0 && (
              <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </Link>

          {/* Subtle Admin Shield Link */}
          <Link
            href="/admin"
            aria-label="Admin dashboard"
            title="Admin dashboard"
            className={cn(
              "hidden h-9 w-9 items-center justify-center rounded-xl border transition sm:inline-flex",
              pathname.startsWith("/admin")
                ? "border-violet-500/45 bg-violet-500/15 text-violet-400"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            )}
          >
            <ShieldCheck className="h-4 w-4" />
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            aria-expanded={drawerOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)] md:hidden"
          >
            {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 pt-3 pb-5 shadow-2xl backdrop-blur-xl md:hidden">
          <form onSubmit={handleSearchSubmit} role="search" className="mb-3">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search apps, games, tools..."
                aria-label="Search apps"
                className="input-surface h-10 w-full rounded-xl pr-4 pl-10 text-sm"
              />
            </div>
          </form>

          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                    active
                      ? "bg-[var(--bg-pill)] text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)]"
                  )}
                >
                  <span>{link.label}</span>
                  {active && (
                    <span className="h-2 w-2 rounded-full bg-gradient-to-r from-blue-500 to-violet-500" />
                  )}
                </Link>
              );
            })}
            <div className="my-2 h-px bg-[var(--border-subtle)]" />
            <Link
              href="/account"
              className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-elevated)]"
            >
              <span className="inline-flex items-center gap-2">
                <Heart className="h-4 w-4" />
                Saved Apps & Account
              </span>
              {wishlistCount > 0 && (
                <span className="rounded-full bg-blue-600/20 px-2 py-0.5 text-xs font-semibold text-blue-400">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <Link
              href="/admin"
              className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Console
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
