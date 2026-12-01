"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";
import { authenticateDemoUser } from "@/lib/sim/auth";
import { useSimStore } from "@/stores/useSimStore";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const loginUser = useSimStore((s) => s.loginUser);

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [rememberTerminal, setRememberTerminal] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [infoNote, setInfoNote] = React.useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoNote(null);

    const account = authenticateDemoUser(email, password);
    if (!account) {
      setError("Invalid email or password. Please check your credentials.");
      return;
    }

    setSubmitting(true);
    loginUser(account);
    router.push(account.landingRoute);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 sm:p-6">
      <Card className="w-full max-w-md overflow-hidden">
        <div className="bg-nav px-6 py-6 text-nav-foreground">
          <div className="flex items-center gap-3.5">
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"
            >
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-nav-foreground">
                SweetOps 360
              </h1>
              <p className="mt-0.5 text-xs font-medium text-nav-muted">
                Mithai Chain Operations • 1 Central Kitchen • 3 Outlets
              </p>
            </div>
          </div>
        </div>

        <CardHeader className="px-6 pt-6 pb-2">
          <CardTitle className="text-xl">Sign in to your workspace</CardTitle>
          <CardDescription>
            Enter your work email and password to access your outlet or kitchen
            console.
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 pt-3">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-bg p-3 text-xs font-medium text-danger-text"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {infoNote && (
              <div
                role="status"
                className="rounded-xl border border-info/30 bg-info-bg p-3 text-xs font-medium text-info-text"
              >
                {infoNote}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Work Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@sweetops.in"
                  className="h-11 w-full rounded-xl border border-border bg-muted/40 pl-10 pr-3.5 text-sm text-foreground transition-colors focus:border-secondary focus:bg-card focus:outline-none focus:ring-2 focus:ring-secondary/20"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="h-11 w-full rounded-xl border border-border bg-muted/40 pl-10 pr-11 text-sm text-foreground transition-colors focus:border-secondary focus:bg-card focus:outline-none focus:ring-2 focus:ring-secondary/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
              <label className="inline-flex items-center gap-2 text-muted-foreground cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberTerminal}
                  onChange={(e) => setRememberTerminal(e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-secondary cursor-pointer"
                />
                <span>Remember this terminal</span>
              </label>

              <button
                type="button"
                onClick={() =>
                  setInfoNote(
                    "Please contact Central Kitchen IT Ops to reset your terminal password."
                  )
                }
                className="font-medium text-secondary hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              variant="secondary"
              size="lg"
              disabled={submitting}
              className="w-full rounded-xl border border-primary/30 hover:border-primary"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Signing in…</span>
                </>
              ) : (
                <>
                  <span>Sign In to SweetOps 360</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/30 px-6 py-3.5 text-[11px] text-muted-foreground">
          <span>Central Kitchen &amp; Outlet POS Portal • v1.0</span>
          <span>Need IT support? Central Kitchen Ops</span>
        </CardFooter>
      </Card>
    </div>
  );
}
