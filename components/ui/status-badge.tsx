"use client";

import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Sparkles,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type StatusTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "saffron";

const TONE_STYLES: Record<StatusTone, string> = {
  success: "bg-success-bg text-success-text border-success/20",
  warning: "bg-warning-bg text-warning-text border-warning/25",
  danger: "bg-danger-bg text-danger-text border-danger/25",
  info: "bg-info-bg text-info-text border-info/25",
  neutral: "bg-muted text-muted-foreground border-border",
  saffron: "bg-primary/20 text-foreground border-primary/40",
};

const TONE_ICONS: Record<StatusTone, React.ComponentType<{ className?: string }>> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
  info: Info,
  neutral: Clock,
  saffron: Sparkles,
};

export interface StatusBadgeProps {
  tone?: StatusTone;
  label: string;
  icon?: React.ReactNode;
  pulse?: boolean;
  className?: string;
}

export function StatusBadge({
  tone = "neutral",
  label,
  icon,
  pulse = false,
  className,
}: StatusBadgeProps) {
  const DefaultIcon = TONE_ICONS[tone];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5",
        TONE_STYLES[tone],
        pulse && "animate-status-pulse",
        className
      )}
    >
      <span aria-hidden="true" className="shrink-0">
        {icon ?? <DefaultIcon className="h-3.5 w-3.5" />}
      </span>
      <span>{label}</span>
    </span>
  );
}
