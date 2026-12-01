"use client";

import * as React from "react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Kitchen2DModel } from "@/components/store-map/Kitchen2DModel";
import { SEED_PRODUCTION_BATCHES, type SeedProductionBatch } from "@/lib/sim/seed-data";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Kanban, type KanbanColumn } from "@/components/ui/kanban";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { useSimStore } from "@/stores/useSimStore";

interface KdsTicket {
  id: string;
  items: string;
  source: string;
  elapsedMins: number;
  late?: boolean;
}

const KDS_COLUMNS: KanbanColumn<KdsTicket>[] = [
  {
    id: "new",
    title: "New Tickets",
    items: [
      { id: "KOT-118", items: "2x Kaju Katli 500g, 1x Masala Chai", source: "Table 04 • Indiranagar", elapsedMins: 3 },
      { id: "KOT-119", items: "4x Samosa Chaat, 2x Badam Milk", source: "POS-01 • Takeaway", elapsedMins: 5 },
    ],
  },
  {
    id: "preparing",
    title: "Preparing",
    items: [
      { id: "KOT-115", items: "4x Warm Gulab Jamun, 2x Jalebi & Rabri", source: "Table 08 • Indiranagar", elapsedMins: 34, late: true },
      { id: "KOT-116", items: "2x Rasmalai, 1x Badam Halwa", source: "Table 02 • Jayanagar", elapsedMins: 12 },
    ],
  },
  {
    id: "ready",
    title: "Ready for Pickup",
    items: [
      { id: "KOT-114", items: "1x Royal Assorted Mithai 1kg", source: "POS-02 • Indiranagar", elapsedMins: 1 },
    ],
  },
];

const BATCH_COLUMNS: ColumnDef<SeedProductionBatch>[] = [
  { key: "id", header: "Batch", sortable: true, sortValue: (b) => b.id, cell: (b) => <span className="font-semibold tabular-nums">{b.id}</span> },
  { key: "productName", header: "Product", cell: (b) => b.productName },
  { key: "planned", header: "Planned", align: "right", cell: (b) => `${b.plannedKg} kg` },
  { key: "actual", header: "Actual", align: "right", cell: (b) => `${b.actualKg} kg` },
  { key: "wastage", header: "Wastage", align: "right", cell: (b) => `${b.wastagePct}%` },
  { key: "eff", header: "Efficiency", align: "right", cell: (b) => `${b.efficiencyPct}%` },
  {
    key: "status",
    header: "Status",
    cell: (b) => (
      <StatusBadge
        tone={
          b.status === "Dispatched"
            ? "success"
            : b.status === "In Progress"
              ? "saffron"
              : b.status === "Quality Check"
                ? "warning"
                : "neutral"
        }
        label={b.status}
      />
    ),
  },
];

export default function KitchenPage() {
  const { theme, setTheme } = useSimStore();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Breadcrumb items={[{ label: "Kitchen (KDS & Floor Model)" }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Central Mithai Kitchen & KDS
            </h1>
            <StatusBadge tone="saffron" label="Live Mock Data" />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            KDS ticket board, central production batches, and 2D/2.5D kitchen floor model.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            setTheme(theme === "kitchen-dark" ? "light" : "kitchen-dark")
          }
        >
          {theme === "kitchen-dark"
            ? "Switch to Cream Light"
            : "Preview Kitchen-Dark"}
        </Button>
      </div>

      <section aria-label="KDS ticket board" className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-foreground">
          KDS Ticket Board
        </h2>
        <Kanban
          columns={KDS_COLUMNS}
          keyField={(t) => t.id}
          renderCard={(t) => (
            <div
              className={`rounded-[var(--radius-md)] border p-3 shadow-xs ${
                t.late
                  ? "border-danger bg-danger-bg/40"
                  : "border-border bg-card"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-primary-text tabular-nums">
                  {t.id}
                </span>
                <StatusBadge
                  tone={t.late ? "danger" : "neutral"}
                  label={`${t.elapsedMins}m`}
                />
              </div>
              <p className="mt-1 text-sm font-semibold text-foreground">{t.items}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t.source}</p>
            </div>
          )}
        />
      </section>

      <Kitchen2DModel />

      <section aria-label="Production batches" className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Production Batches (Central Kitchen)
        </h2>
        <DataTable
          data={SEED_PRODUCTION_BATCHES}
          columns={BATCH_COLUMNS}
          keyField={(b) => b.id}
          caption="Central kitchen production batches"
        />
      </section>
    </div>
  );
}
