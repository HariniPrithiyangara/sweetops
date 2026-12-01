"use client";

import * as React from "react";
import { Table2, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface HeatmapRow {
  rowLabel: string;
  cells: {
    colLabel: string;
    value: number;
    formattedValue?: string;
  }[];
}

export interface HeatmapProps {
  title?: string;
  rows: HeatmapRow[];
  colLabels: string[];
  className?: string;
}

export function Heatmap({
  title,
  rows,
  colLabels,
  className,
}: HeatmapProps) {
  const [asTable, setAsTable] = React.useState(false);

  const maxVal = React.useMemo(() => {
    let max = 0;
    for (const r of rows) {
      for (const c of r.cells) {
        if (c.value > max) max = c.value;
      }
    }
    return max || 1;
  }, [rows]);

  const getIntensityClass = (value: number) => {
    const ratio = value / maxVal;
    if (ratio >= 0.8) return "bg-primary text-primary-foreground font-semibold";
    if (ratio >= 0.55) return "bg-primary/65 text-foreground font-medium";
    if (ratio >= 0.3) return "bg-primary/35 text-foreground";
    if (ratio > 0) return "bg-primary/15 text-muted-foreground";
    return "bg-muted/60 text-muted-foreground";
  };

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between gap-2">
        {title && (
          <h4 className="font-display text-base font-semibold text-foreground">
            {title}
          </h4>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setAsTable((prev) => !prev)}
          aria-pressed={asTable}
        >
          {asTable ? (
            <>
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Heatmap view</span>
            </>
          ) : (
            <>
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Table fallback</span>
            </>
          )}
        </Button>
      </div>

      {asTable ? (
        <div className="overflow-x-auto rounded-[var(--radius-md)] border border-border bg-card">
          <table className="w-full border-collapse text-xs">
            <thead className="border-b border-border bg-muted/60 text-muted-foreground">
              <tr>
                <th scope="col" className="px-3 py-2 text-left font-semibold">
                  Segment
                </th>
                {colLabels.map((c) => (
                  <th key={c} scope="col" className="px-3 py-2 text-right font-semibold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.rowLabel}>
                  <th scope="row" className="px-3 py-2 text-left font-medium text-foreground">
                    {r.rowLabel}
                  </th>
                  {r.cells.map((c) => (
                    <td
                      key={c.colLabel}
                      className="px-3 py-2 text-right tabular-nums text-foreground"
                    >
                      {c.formattedValue ?? c.value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-md)] border border-border bg-card p-3">
          <div
            className="grid gap-1.5 min-w-[520px]"
            style={{
              gridTemplateColumns: `110px repeat(${colLabels.length}, minmax(0, 1fr))`,
            }}
          >
            <div />
            {colLabels.map((c) => (
              <div
                key={c}
                className="text-center text-[11px] font-semibold text-muted-foreground pb-1"
              >
                {c}
              </div>
            ))}

            {rows.map((r) => (
              <React.Fragment key={r.rowLabel}>
                <div className="flex items-center text-xs font-medium text-foreground pr-2">
                  {r.rowLabel}
                </div>
                {r.cells.map((c) => (
                  <div
                    key={`${r.rowLabel}-${c.colLabel}`}
                    title={`${r.rowLabel} • ${c.colLabel}: ${c.formattedValue ?? c.value}`}
                    aria-label={`${r.rowLabel} ${c.colLabel}: ${c.formattedValue ?? c.value}`}
                    className={cn(
                      "flex h-9 items-center justify-center rounded-[var(--radius-sm)] text-xs tabular-nums transition-colors",
                      getIntensityClass(c.value)
                    )}
                  >
                    {c.formattedValue ?? c.value}
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
