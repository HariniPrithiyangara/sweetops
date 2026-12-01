"use client";

import * as React from "react";
import { Clock, Flame, TrendingUp } from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Heatmap } from "@/components/ui/heatmap";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { KPITile } from "@/components/ui/kpi-tile";
import { StatusBadge } from "@/components/ui/status-badge";
import { Stepper } from "@/components/ui/stepper";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { formatINR } from "@/lib/format";

const HEATMAP_COLS = ["9 AM", "12 PM", "3 PM", "6 PM", "9 PM"];
const HEATMAP_ROWS = [
  {
    rowLabel: "Indiranagar",
    cells: [
      { colLabel: "9 AM", value: 22000, formattedValue: "₹22k" },
      { colLabel: "12 PM", value: 48000, formattedValue: "₹48k" },
      { colLabel: "3 PM", value: 31000, formattedValue: "₹31k" },
      { colLabel: "6 PM", value: 86000, formattedValue: "₹86k" },
      { colLabel: "9 PM", value: 62000, formattedValue: "₹62k" },
    ],
  },
  {
    rowLabel: "Koramangala",
    cells: [
      { colLabel: "9 AM", value: 14000, formattedValue: "₹14k" },
      { colLabel: "12 PM", value: 35000, formattedValue: "₹35k" },
      { colLabel: "3 PM", value: 24000, formattedValue: "₹24k" },
      { colLabel: "6 PM", value: 68000, formattedValue: "₹68k" },
      { colLabel: "9 PM", value: 51000, formattedValue: "₹51k" },
    ],
  },
  {
    rowLabel: "Jayanagar",
    cells: [
      { colLabel: "9 AM", value: 19000, formattedValue: "₹19k" },
      { colLabel: "12 PM", value: 41000, formattedValue: "₹41k" },
      { colLabel: "3 PM", value: 28000, formattedValue: "₹28k" },
      { colLabel: "6 PM", value: 74000, formattedValue: "₹74k" },
      { colLabel: "9 PM", value: 55000, formattedValue: "₹55k" },
    ],
  },
];

interface BranchPnL {
  outlet: string;
  revenue: number;
  cogs: number;
  grossMarginPct: number;
  cashReconDiff: number;
}

const BRANCH_PNL: BranchPnL[] = [
  { outlet: "Indiranagar Flagship", revenue: 249000, cogs: 136950, grossMarginPct: 45.0, cashReconDiff: -80 },
  { outlet: "Koramangala Express", revenue: 192000, cogs: 109440, grossMarginPct: 43.0, cashReconDiff: 0 },
  { outlet: "Jayanagar Heritage", revenue: 217000, cogs: 121520, grossMarginPct: 44.0, cashReconDiff: 85 },
];

export default function ReportsPage() {
  const cols: ColumnDef<BranchPnL>[] = [
    { key: "outlet", header: "Outlet", cell: (r) => <span className="font-semibold">{r.outlet}</span> },
    { key: "rev", header: "Revenue", align: "right", cell: (r) => formatINR(r.revenue) },
    { key: "cogs", header: "COGS", align: "right", cell: (r) => formatINR(r.cogs) },
    { key: "gm", header: "Gross Margin", align: "right", cell: (r) => `${r.grossMarginPct.toFixed(1)}%` },
    { key: "recon", header: "Cash Recon", align: "right", cell: (r) => formatINR(r.cashReconDiff) },
  ];

  // Compute peak sales time directly from HEATMAP_ROWS
  const timeAnalysis = React.useMemo(() => {
    const slotTotals = HEATMAP_COLS.map((slot, colIdx) => {
      const total = HEATMAP_ROWS.reduce((sum, row) => sum + row.cells[colIdx].value, 0);
      return { slot, total };
    });
    const grandTotal = slotTotals.reduce((sum, s) => sum + s.total, 0);
    const sorted = [...slotTotals].sort((a, b) => b.total - a.total);
    const peak = sorted[0];
    const runnerUp = sorted[1];
    const quietest = sorted[sorted.length - 1];

    const perOutletPeak = HEATMAP_ROWS.map((row) => {
      const best = [...row.cells].sort((a, b) => b.value - a.value)[0];
      return { outlet: row.rowLabel, slot: best.colLabel, value: best.value };
    });

    return {
      peak,
      runnerUp,
      quietest,
      peakSharePct: grandTotal > 0 ? (peak.total / grandTotal) * 100 : 0,
      grandTotal,
      perOutletPeak,
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Breadcrumb items={[{ label: "Reports & Trace a Sale" }]} />

      <div>
        <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
          Reports & Trace-a-Sale Lineage
        </h1>
        <p className="text-sm text-muted-foreground">
          Peak sales time analysis, hourly heatmap (with table fallback), branch P&L, and full ingredient traceability.
        </p>
      </div>

      {/* Peak Sales Time Analysis */}
      <section aria-label="Peak sales time analysis" className="grid gap-4 lg:grid-cols-3">
        <KPITile
          title={`Peak Slot (${timeAnalysis.peak.slot} – 8 PM)`}
          value={timeAnalysis.peak.total}
          format="currency"
          deltaPercent={timeAnalysis.peakSharePct}
          subtitle={`${timeAnalysis.peakSharePct.toFixed(1)}% of daily chain revenue`}
          icon={<Flame className="h-4 w-4" />}
        />
        <KPITile
          title={`Second Highest (${timeAnalysis.runnerUp.slot})`}
          value={timeAnalysis.runnerUp.total}
          format="currency"
          subtitle="Evening dessert & takeaway rush"
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              When Sales Are Highest
            </span>
            <Clock className="h-4 w-4 text-primary-text" aria-hidden="true" />
          </div>
          <div className="mt-2 space-y-1.5 text-xs">
            <p className="font-display text-lg font-semibold text-foreground">
              {timeAnalysis.peak.slot} Window (6:00 PM – 8:00 PM)
            </p>
            <p className="text-muted-foreground">
              All 3 outlets peak at <strong className="text-foreground">{timeAnalysis.peak.slot}</strong>{" "}
              ({timeAnalysis.perOutletPeak.map((o) => `${o.outlet}: ${formatINR(o.value)}`).join(" • ")}).
              Lowest traffic is at <strong className="text-foreground">{timeAnalysis.quietest.slot}</strong>{" "}
              ({formatINR(timeAnalysis.quietest.total)}).
            </p>
          </div>
          <div className="mt-3">
            <StatusBadge tone="saffron" label="Staff & Mithai Prep Peak: 5:15 PM" />
          </div>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Trace a Sale: Order #ORD-1042 (Kaju Katli 500g)</CardTitle>
          <CardDescription>End-to-end lineage from counter sale back to supplier lot.</CardDescription>
        </CardHeader>
        <CardContent>
          <Stepper
            steps={[
              { id: "sale", label: "Sale #ORD-1042", description: "Indiranagar POS-01", status: "completed" },
              { id: "batch", label: "Batch #CK-402", description: "Central Kitchen Grinder", status: "completed" },
              { id: "ing", label: "Lot ZAN-W180-88", description: "Goa W180 Cashews", status: "completed" },
              { id: "sup", label: "Zantye Cashew Co.", description: "Mapusa, Goa", status: "current" },
            ]}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-5">
          <Heatmap
            title="Hourly Revenue Heatmap by Outlet"
            rows={HEATMAP_ROWS}
            colLabels={HEATMAP_COLS}
          />
        </CardContent>
      </Card>

      <DataTable
        data={BRANCH_PNL}
        columns={cols}
        keyField={(r) => r.outlet}
        caption="Daily P&L and cash reconciliation by branch"
      />
    </div>
  );
}
