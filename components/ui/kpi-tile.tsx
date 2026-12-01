"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatINR, formatNumberIN } from "@/lib/format";

export interface KPITileProps {
  title: string;
  value: number;
  format?: "currency" | "number";
  deltaPercent?: number;
  deltaLabel?: string;
  positiveIsGood?: boolean;
  subtitle?: string;
  icon?: React.ReactNode;
  href?: string;
  onDrillDown?: () => void;
  loading?: boolean;
  className?: string;
}

export function KPITile({
  title,
  value,
  format = "number",
  deltaPercent,
  deltaLabel = "vs yesterday",
  positiveIsGood = true,
  subtitle,
  icon,
  href,
  onDrillDown,
  loading = false,
  className,
}: KPITileProps) {
  const [displayValue, setDisplayValue] = React.useState(value);

  React.useEffect(() => {
    if (loading) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplayValue(value);
      return;
    }

    const start = displayValue;
    const diff = value - start;
    if (diff === 0) return;

    const duration = 220;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(start + diff * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, loading]);

  if (loading) {
    return (
      <Card className={cn("p-5", className)}>
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
        <Skeleton className="mt-4 h-9 w-32" />
        <Skeleton className="mt-3 h-4 w-28" />
      </Card>
    );
  }

  const formatted =
    format === "currency"
      ? formatINR(displayValue)
      : formatNumberIN(displayValue);

  const isPositive = (deltaPercent ?? 0) >= 0;
  const isGood = positiveIsGood ? isPositive : !isPositive;

  const content = (
    <Card
      className={cn(
        "group relative flex flex-col justify-between p-5 transition-all duration-150 ease-out",
        (href || onDrillDown) &&
          "hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-elevated)] cursor-pointer",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </span>
        {icon && (
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-muted text-foreground"
          >
            {icon}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="font-display text-3xl font-semibold tracking-tight text-foreground tabular-nums">
          {formatted}
        </span>
        {(href || onDrillDown) && (
          <ChevronRight
            aria-hidden="true"
            className="h-4 w-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5"
          />
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        {typeof deltaPercent === "number" && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold tabular-nums",
              isGood
                ? "bg-success-bg text-success-text"
                : "bg-danger-bg text-danger-text"
            )}
          >
            {isPositive ? (
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            ) : (
              <ArrowDownRight aria-hidden="true" className="h-3.5 w-3.5" />
            )}
            <span>{Math.abs(deltaPercent).toFixed(1)}%</span>
          </span>
        )}
        <span className="text-muted-foreground">{subtitle ?? deltaLabel}</span>
      </div>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block rounded-[var(--radius-lg)]">
        {content}
      </Link>
    );
  }

  if (onDrillDown) {
    return (
      <button
        type="button"
        onClick={onDrillDown}
        className="block w-full text-left rounded-[var(--radius-lg)]"
      >
        {content}
      </button>
    );
  }

  return content;
}
