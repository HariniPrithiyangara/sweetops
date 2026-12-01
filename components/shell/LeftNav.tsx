"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import { NAV_ITEMS } from "@/components/shell/nav-config";
import { useSimStore } from "@/stores/useSimStore";
import { ROLE_LABELS } from "@/lib/sim/types";
import { cn } from "@/lib/utils";

interface LeftNavProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function LeftNav({ mobileOpen, onCloseMobile }: LeftNavProps) {
  const pathname = usePathname();
  const role = useSimStore((s) => s.role);

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role));

  const navContent = (
    <div className="flex h-full flex-col bg-nav text-nav-foreground">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-4">
        <Link
          href="/"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 rounded-[var(--radius-sm)] focus-visible:ring-white"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-primary text-primary-foreground shadow-sm"
          >
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <span className="block font-display text-lg font-semibold leading-none tracking-tight text-nav-foreground">
              SweetOps 360
            </span>
            <span className="mt-1 block text-[11px] font-medium text-nav-muted">
              Mithai Chain OS
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-md p-1.5 text-nav-foreground hover:bg-nav-hover lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onCloseMobile}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium transition-colors duration-150",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm font-semibold"
                      : "text-nav-foreground/90 hover:bg-nav-hover hover:text-nav-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-white/10 px-4 py-3 text-xs text-nav-muted">
        <p className="font-medium text-nav-foreground">Role: {ROLE_LABELS[role]}</p>
        <p className="mt-0.5 text-[11px]">1 Central Kitchen • 3 Outlets</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        aria-label="Sidebar navigation"
        className="hidden w-60 shrink-0 border-r border-border lg:block"
      >
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile navigation"
            className="relative z-10 w-64 max-w-[80vw] shadow-xl"
          >
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
