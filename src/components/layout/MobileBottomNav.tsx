"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Heart, Home, Info, Search } from "lucide-react";
import { useStoreClient } from "@/components/providers/StoreClientProvider";
import { cn } from "@/lib/format";

const ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/apps", label: "Apps", icon: Compass },
  { href: "/search", label: "Search", icon: Search },
  { href: "/account", label: "Saved", icon: Heart },
  { href: "/about", label: "About", icon: Info },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const { wishlist } = useStoreClient();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    if (href === "/apps") return pathname === "/apps" || pathname.startsWith("/app/");
    return pathname.startsWith(href);
  }

  const savedCount = mounted ? wishlist.length : 0;

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="glass-nav fixed right-0 bottom-0 left-0 z-50 border-t border-[var(--border-subtle)] border-b-0 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center px-1">
        {ITEMS.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          const isSaved = item.href === "/account";
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors",
                active
                  ? "text-blue-500"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              <span className="relative">
                <Icon className={cn("h-5 w-5", active && "stroke-[2.3]")} />
                {isSaved && savedCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-1 text-[9px] font-bold text-white">
                    {savedCount > 9 ? "9+" : savedCount}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-gradient-to-r from-blue-500 to-violet-500" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
