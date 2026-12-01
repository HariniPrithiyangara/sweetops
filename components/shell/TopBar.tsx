"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Bot,
  LogOut,
  Menu,
  Moon,
  Search,
  Store,
  Sun,
  UserCircle2,
} from "lucide-react";
import { useSimStore } from "@/stores/useSimStore";
import {
  BRANCHES,
  BranchId,
  ROLE_LABELS,
  UserRole,
} from "@/lib/sim/types";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

interface TopBarProps {
  onOpenMobileNav: () => void;
}

export function TopBar({ onOpenMobileNav }: TopBarProps) {
  const router = useRouter();
  const {
    currentUser,
    logoutUser,
    branchId,
    setBranch,
    role,
    setRole,
    theme,
    setTheme,
    notifications,
    markAllNotificationsRead,
    aiOpen,
    setAiOpen,
    searchQuery,
    setSearchQuery,
  } = useSimStore();

  const [notifOpen, setNotifOpen] = React.useState(false);
  const [userOpen, setUserOpen] = React.useState(false);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if (e.key === "/" && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        setNotifOpen(false);
        setUserOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="border-b border-border bg-card/95 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 lg:px-6">
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="icon"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </Button>

          {/* Branch switcher */}
          <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-border bg-background px-2.5 py-1.5">
            <Store className="h-4 w-4 text-secondary" aria-hidden="true" />
            <label htmlFor="branch-switcher" className="sr-only">
              Select branch
            </label>
            <select
              id="branch-switcher"
              value={branchId}
              onChange={(e) => setBranch(e.target.value as BranchId)}
              className="bg-transparent text-sm font-medium text-foreground focus:outline-none cursor-pointer"
            >
              {BRANCHES.map((b) => (
                <option key={b.id} value={b.id} className="bg-card text-foreground">
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Global Search */}
        <div className="relative flex-1 max-w-md min-w-[200px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <label htmlFor="global-search" className="sr-only">
            Global search
          </label>
          <input
            ref={searchInputRef}
            id="global-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search mithai, orders, tables, batches… (press /)"
            className="h-9 w-full rounded-[var(--radius-md)] border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
          />
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "kitchen-dark" : "light")}
            aria-label={
              theme === "light"
                ? "Switch to kitchen-dark theme"
                : "Switch to light cream theme"
            }
            title={
              theme === "light"
                ? "Switch to kitchen-dark theme"
                : "Switch to light cream theme"
            }
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </Button>

          {/* Notifications */}
          <div className="relative">
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                setNotifOpen((p) => !p);
                setUserOpen(false);
              }}
              aria-label={`Notifications (${unreadCount} unread)`}
              aria-expanded={notifOpen}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Button>

            {notifOpen && (
              <div
                role="region"
                aria-label="Notifications"
                className="absolute right-0 z-50 mt-2 w-80 rounded-[var(--radius-lg)] border border-border bg-card p-3 shadow-[var(--shadow-elevated)]"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-display text-sm font-semibold">
                    Alerts & Feed
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-medium text-primary-text hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <ul className="max-h-72 space-y-2 overflow-y-auto">
                  {notifications.map((n) => (
                    <li
                      key={n.id}
                      className={cn(
                        "rounded-[var(--radius-sm)] border border-border p-2.5 text-xs",
                        !n.read && "bg-muted/60"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge tone={n.severity} label={n.severity} />
                        <span className="text-[11px] text-muted-foreground tabular-nums">
                          {n.timeLabel}
                        </span>
                      </div>
                      <p className="mt-1.5 font-semibold text-foreground">{n.title}</p>
                      <p className="mt-0.5 text-muted-foreground">{n.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* AI Assistant */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setAiOpen(!aiOpen)}
            aria-expanded={aiOpen}
          >
            <Bot className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">AI Ops</span>
          </Button>

          {/* User & Role Menu */}
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setUserOpen((p) => !p);
                setNotifOpen(false);
              }}
              aria-expanded={userOpen}
              className="gap-1.5"
            >
              <UserCircle2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">{ROLE_LABELS[role]}</span>
            </Button>

            {userOpen && (
              <div
                role="menu"
                aria-label="User role switcher"
                className="absolute right-0 z-50 mt-2 w-60 rounded-[var(--radius-lg)] border border-border bg-card p-2 shadow-[var(--shadow-elevated)]"
              >
                {currentUser && (
                  <div className="mb-1.5 border-b border-border px-2.5 pb-2">
                    <p className="text-xs font-semibold text-foreground">{currentUser.name}</p>
                    <p className="text-[11px] text-muted-foreground">{currentUser.email}</p>
                  </div>
                )}
                <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Switch Role
                </p>
                {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    role="menuitemradio"
                    aria-checked={role === r}
                    onClick={() => {
                      setRole(r);
                      setUserOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer",
                      role === r
                        ? "bg-primary text-primary-foreground font-semibold"
                        : "text-foreground hover:bg-muted"
                    )}
                  >
                    <span>{ROLE_LABELS[r]}</span>
                    {role === r && <span className="text-[10px]">Active</span>}
                  </button>
                ))}
                <div className="mt-1.5 border-t border-border pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      logoutUser();
                      setUserOpen(false);
                      router.push("/login");
                    }}
                    className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-2 text-left text-xs font-semibold text-danger hover:bg-danger-bg/60 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign Out / Login Page</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
