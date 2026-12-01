"use client";

import * as React from "react";
import {
  AlertTriangle,
  IndianRupee,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { KPITile } from "@/components/ui/kpi-tile";
import { StatusBadge } from "@/components/ui/status-badge";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { Drawer } from "@/components/ui/drawer";
import { Stepper } from "@/components/ui/stepper";
import { Kanban, type KanbanColumn } from "@/components/ui/kanban";
import { Heatmap } from "@/components/ui/heatmap";
import { formatINR } from "@/lib/format";
import { useSimStore } from "@/stores/useSimStore";

interface SampleBatchRow {
  id: string;
  item: string;
  outlet: string;
  qtyKg: number;
  value: number;
  status: "success" | "warning" | "danger";
  statusLabel: string;
}

const SAMPLE_ROWS: SampleBatchRow[] = [
  {
    id: "CK-402",
    item: "Kaju Katli (Silver Leaf)",
    outlet: "Indiranagar Flagship",
    qtyKg: 45,
    value: 54000,
    status: "success",
    statusLabel: "Ready",
  },
  {
    id: "CK-403",
    item: "Mysore Pak (Pure Ghee)",
    outlet: "Jayanagar Heritage",
    qtyKg: 30,
    value: 28500,
    status: "warning",
    statusLabel: "Preparing",
  },
  {
    id: "CK-404",
    item: "Motichoor Ladoo",
    outlet: "Koramangala Express",
    qtyKg: 25,
    value: 19500,
    status: "danger",
    statusLabel: "Delayed",
  },
];

const COLUMNS: ColumnDef<SampleBatchRow>[] = [
  {
    key: "id",
    header: "Batch",
    sortable: true,
    sortValue: (r) => r.id,
    cell: (r) => <span className="font-semibold tabular-nums">{r.id}</span>,
  },
  {
    key: "item",
    header: "Mithai",
    sortable: true,
    sortValue: (r) => r.item,
    cell: (r) => r.item,
  },
  {
    key: "outlet",
    header: "Destination",
    cell: (r) => r.outlet,
  },
  {
    key: "qtyKg",
    header: "Qty (kg)",
    align: "right",
    sortable: true,
    sortValue: (r) => r.qtyKg,
    cell: (r) => `${r.qtyKg} kg`,
  },
  {
    key: "value",
    header: "Est. Value",
    align: "right",
    sortable: true,
    sortValue: (r) => r.value,
    cell: (r) => formatINR(r.value),
  },
  {
    key: "status",
    header: "Status",
    cell: (r) => <StatusBadge tone={r.status} label={r.statusLabel} />,
  },
];

const KANBAN_COLS: KanbanColumn<{ id: string; title: string; meta: string }>[] = [
  {
    id: "new",
    title: "New",
    items: [{ id: "KOT-118", title: "2x Kaju Katli 500g", meta: "Table 04 • 2m ago" }],
  },
  {
    id: "preparing",
    title: "Preparing",
    items: [{ id: "KOT-116", title: "4x Warm Gulab Jamun", meta: "Table 08 • 14m" }],
  },
  {
    id: "ready",
    title: "Ready",
    items: [{ id: "KOT-114", title: "1kg Assorted Gift Box", meta: "POS-01 • Ready" }],
  },
];

const HEATMAP_COLS = ["9 AM", "12 PM", "3 PM", "6 PM", "9 PM"];
const HEATMAP_ROWS = [
  {
    rowLabel: "Indiranagar",
    cells: [
      { colLabel: "9 AM", value: 18000, formattedValue: "₹18k" },
      { colLabel: "12 PM", value: 42000, formattedValue: "₹42k" },
      { colLabel: "3 PM", value: 26000, formattedValue: "₹26k" },
      { colLabel: "6 PM", value: 78000, formattedValue: "₹78k" },
      { colLabel: "9 PM", value: 54000, formattedValue: "₹54k" },
    ],
  },
  {
    rowLabel: "Koramangala",
    cells: [
      { colLabel: "9 AM", value: 12000, formattedValue: "₹12k" },
      { colLabel: "12 PM", value: 31000, formattedValue: "₹31k" },
      { colLabel: "3 PM", value: 21000, formattedValue: "₹21k" },
      { colLabel: "6 PM", value: 64000, formattedValue: "₹64k" },
      { colLabel: "9 PM", value: 49000, formattedValue: "₹49k" },
    ],
  },
];

export default function PhaseOneHomePage() {
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [loadingDemo, setLoadingDemo] = React.useState(false);
  const { density, setDensity } = useSimStore();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              SweetOps 360 — Phase 1 Foundation
            </h1>
            <StatusBadge tone="saffron" label="Component Kit Preview" />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Design tokens, App Shell, Simulator Bar, and core UI primitives. Full
            seeded Dashboard lands in Phase 2.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Density mode"
            className="inline-flex rounded-[var(--radius-md)] border border-border bg-card p-1 text-xs"
          >
            {(["owner", "cashier", "kitchen"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDensity(d)}
                aria-pressed={density === d}
                className={`rounded-[var(--radius-sm)] px-2.5 py-1 font-semibold capitalize transition-colors cursor-pointer ${
                  density === d
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setLoadingDemo((p) => !p)}
          >
            {loadingDemo ? "Show Data" : "Preview Skeletons"}
          </Button>
          <Button variant="primary" size="sm" onClick={() => setDrawerOpen(true)}>
            Open Sample Drawer
          </Button>
        </div>
      </div>

      {/* KPI Tiles */}
      <section aria-label="Sample KPI tiles" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPITile
          title="Chain Revenue (Sample)"
          value={658000}
          format="currency"
          deltaPercent={14.2}
          loading={loadingDemo}
          href="/reports"
          icon={<IndianRupee className="h-4 w-4" />}
        />
        <KPITile
          title="Peak Sales: 6 PM – 8 PM"
          value={228000}
          format="currency"
          deltaPercent={34.7}
          subtitle="34.7% of daily revenue"
          loading={loadingDemo}
          href="/reports"
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <KPITile
          title="Orders Fulfilled"
          value={418}
          deltaPercent={8.6}
          loading={loadingDemo}
          href="/pos"
          icon={<ShoppingBag className="h-4 w-4" />}
        />
        <KPITile
          title="Low-Stock Alerts"
          value={4}
          deltaPercent={-20.0}
          positiveIsGood={false}
          subtitle="vs yesterday (lower is better)"
          loading={loadingDemo}
          href="/inventory"
          icon={<AlertTriangle className="h-4 w-4" />}
        />
      </section>

      {/* Buttons, Badges & Stepper */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Actions & Status Language</CardTitle>
            <CardDescription>
              Saffron primary, Cardamom secondary, Maroon alerts, and 56px Cashier touch target.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary">Primary Saffron</Button>
              <Button variant="secondary">Cardamom Action</Button>
              <Button variant="danger">Maroon Alert</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="primary" size="touch">
                56px Cashier Target
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="success" label="Available" />
              <StatusBadge tone="saffron" label="Order Ready" pulse />
              <StatusBadge tone="warning" label="Needs Bill" />
              <StatusBadge tone="danger" label="Late > 30m" />
              <StatusBadge tone="info" label="Cleaning" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Purchase Order Stepper</CardTitle>
            <CardDescription>
              Accessible step indicator for Supplier & Kitchen workflows.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Stepper
              steps={[
                { id: "1", label: "Requested", status: "completed" },
                { id: "2", label: "Ordered", status: "completed" },
                { id: "3", label: "Received", status: "current" },
                { id: "4", label: "Inspected", status: "upcoming" },
                { id: "5", label: "Stocked", status: "upcoming" },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      {/* DataTable */}
      <section aria-label="Sample batch table" className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Sortable DataTable (Indian Grouping)
        </h2>
        <DataTable
          data={SAMPLE_ROWS}
          columns={COLUMNS}
          keyField={(r) => r.id}
          loading={loadingDemo}
          caption="Sample central kitchen production batches"
        />
      </section>

      {/* Kanban & Heatmap */}
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Kanban Primitive (KDS Preview)</CardTitle>
          </CardHeader>
          <CardContent>
            <Kanban
              columns={KANBAN_COLS}
              keyField={(i) => i.id}
              loading={loadingDemo}
              renderCard={(item) => (
                <div className="rounded-[var(--radius-md)] border border-border bg-card p-3 shadow-xs">
                  <p className="text-xs font-semibold text-primary-text tabular-nums">
                    {item.id}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.meta}</p>
                </div>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Heatmap with Table Fallback</CardTitle>
          </CardHeader>
          <CardContent>
            <Heatmap rows={HEATMAP_ROWS} colLabels={HEATMAP_COLS} />
          </CardContent>
        </Card>
      </div>

      <Drawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title="Sample Zone / Record Drawer"
        description="Keyboard accessible slide-over (Esc to close)."
      >
        <p className="text-sm text-muted-foreground">
          This Drawer primitive will power the 2D/3D Store Map zone inspector in
          Phase 3 and the Stock Ledger / Trace-a-Sale drawers in Phases 5–6.
        </p>
      </Drawer>
    </div>
  );
}
