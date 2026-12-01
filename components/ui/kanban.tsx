"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export interface KanbanColumn<T> {
  id: string;
  title: string;
  badge?: React.ReactNode;
  items: T[];
  emptyText?: string;
}

export interface KanbanProps<T> {
  columns: KanbanColumn<T>[];
  keyField: (item: T) => string;
  renderCard: (item: T, columnId: string) => React.ReactNode;
  loading?: boolean;
  className?: string;
}

export function Kanban<T>({
  columns,
  keyField,
  renderCard,
  loading = false,
  className,
}: KanbanProps<T>) {
  if (loading) {
    return (
      <div className={cn("grid gap-4 md:grid-cols-3", className)}>
        {[1, 2, 3].map((col) => (
          <div
            key={col}
            className="rounded-[var(--radius-lg)] border border-border bg-card p-4 space-y-3"
          >
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid gap-4 md:grid-cols-2 lg:grid-cols-3",
        className
      )}
    >
      {columns.map((col) => (
        <section
          key={col.id}
          aria-label={col.title}
          className="flex flex-col rounded-[var(--radius-lg)] border border-border bg-muted/40 p-3"
        >
          <header className="mb-3 flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-semibold text-foreground">
                {col.title}
              </h3>
              <span className="rounded-full bg-card px-2 py-0.5 text-xs font-semibold text-muted-foreground border border-border tabular-nums">
                {col.items.length}
              </span>
            </div>
            {col.badge}
          </header>

          <div className="flex flex-1 flex-col gap-2.5">
            {col.items.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-[var(--radius-md)] border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                {col.emptyText ?? "No items in this stage"}
              </div>
            ) : (
              col.items.map((item) => (
                <div key={keyField(item)}>{renderCard(item, col.id)}</div>
              ))
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
