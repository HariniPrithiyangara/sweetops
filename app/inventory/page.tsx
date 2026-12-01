"use client";

import * as React from "react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { MITHAI_CATALOG } from "@/lib/sim/catalog";
import { SEED_PRODUCTION_BATCHES } from "@/lib/sim/seed-data";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Drawer } from "@/components/ui/drawer";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

interface RawLot {
  id: string;
  material: string;
  stockKg: number;
  minKg: number;
  expiryDays: number;
  supplier: string;
}

const RAW_LOTS: RawLot[] = [
  { id: "LOT-GHEE-19", material: "A2 Cow Ghee (Kolar)", stockKg: 28, minKg: 35, expiryDays: 14, supplier: "Nandini & Kolar A2 Dairy Co-op" },
  { id: "LOT-KHOYA-31", material: "Fresh Buffalo Khoya", stockKg: 140, minKg: 80, expiryDays: 3, supplier: "Nandini & Kolar A2 Dairy Co-op" },
  { id: "LOT-KAJU-88", material: "Goa Cashew W180", stockKg: 95, minKg: 60, expiryDays: 45, supplier: "Zantye Cashew & Dry Fruits" },
  { id: "LOT-SUG-42", material: "Sulphur-Free Cane Sugar", stockKg: 310, minKg: 150, expiryDays: 180, supplier: "Mandya Organic Cane Mills" },
  { id: "LOT-KESAR-07", material: "Pampore Saffron (Grade A)", stockKg: 2.4, minKg: 1.5, expiryDays: 240, supplier: "Pampore Kesar & Cardamom Guild" },
];

export default function InventoryPage() {
  const [tab, setTab] = React.useState<"raw" | "wip" | "finished">("raw");
  const [selectedItem, setSelectedItem] = React.useState<{ title: string; detail: string } | null>(null);

  const rawCols: ColumnDef<RawLot>[] = [
    { key: "id", header: "FEFO Lot", cell: (r) => <span className="font-semibold tabular-nums">{r.id}</span> },
    { key: "material", header: "Ingredient", cell: (r) => r.material },
    { key: "stock", header: "On Hand", align: "right", sortable: true, sortValue: (r) => r.stockKg, cell: (r) => `${r.stockKg} kg` },
    { key: "min", header: "Min", align: "right", cell: (r) => `${r.minKg} kg` },
    { key: "expiry", header: "Expiry", align: "right", sortable: true, sortValue: (r) => r.expiryDays, cell: (r) => `${r.expiryDays}d` },
    {
      key: "status",
      header: "Status",
      cell: (r) => (
        <StatusBadge
          tone={r.stockKg < r.minKg ? "danger" : r.expiryDays <= 5 ? "warning" : "success"}
          label={r.stockKg < r.minKg ? "Low Stock" : r.expiryDays <= 5 ? "Use First (FEFO)" : "Healthy"}
        />
      ),
    },
  ];

  const finishedCols: ColumnDef<(typeof MITHAI_CATALOG)[number]>[] = [
    { key: "sku", header: "SKU", cell: (r) => <span className="font-semibold tabular-nums">{r.sku}</span> },
    { key: "name", header: "Product", cell: (r) => r.name },
    { key: "category", header: "Category", cell: (r) => r.category },
    { key: "price", header: "Base Price", align: "right", cell: (r) => formatINR(r.basePrice) },
    { key: "stock", header: "Stock", align: "right", sortable: true, sortValue: (r) => r.stockKg, cell: (r) => `${r.stockKg} ${r.unitType === "weight" ? "kg" : "pcs"}` },
    { key: "shelf", header: "Shelf Life", align: "right", cell: (r) => `${r.shelfLifeHours}h` },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Breadcrumb items={[{ label: "Inventory (FEFO)" }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
            Inventory & FEFO Batches
          </h1>
          <p className="text-sm text-muted-foreground">
            Raw ingredients, work-in-progress batches, and finished mithai SKUs.
          </p>
        </div>

        <div role="tablist" aria-label="Inventory stages" className="inline-flex rounded-[var(--radius-md)] border border-border bg-muted p-1 text-xs">
          {(["raw", "wip", "finished"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-[var(--radius-sm)] px-3 py-1.5 font-semibold capitalize cursor-pointer",
                tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t === "wip" ? "Work-in-Progress" : t}
            </button>
          ))}
        </div>
      </div>

      {tab === "raw" && (
        <DataTable
          data={RAW_LOTS}
          columns={rawCols}
          keyField={(r) => r.id}
          onRowClick={(r) =>
            setSelectedItem({
              title: `${r.material} (${r.id})`,
              detail: `Supplier: ${r.supplier} • On hand: ${r.stockKg} kg (Min ${r.minKg} kg) • Expires in ${r.expiryDays} days.`,
            })
          }
          caption="Raw ingredient FEFO lots"
        />
      )}

      {tab === "wip" && (
        <DataTable
          data={SEED_PRODUCTION_BATCHES}
          columns={[
            { key: "id", header: "Batch", cell: (b) => <span className="font-semibold tabular-nums">{b.id}</span> },
            { key: "productName", header: "Mithai", cell: (b) => b.productName },
            { key: "planned", header: "Planned", align: "right", cell: (b) => `${b.plannedKg} kg` },
            { key: "actual", header: "Actual", align: "right", cell: (b) => `${b.actualKg} kg` },
            { key: "lot", header: "Source Lot", cell: (b) => b.supplierLot },
            { key: "status", header: "Stage", cell: (b) => <StatusBadge tone="saffron" label={b.status} /> },
          ]}
          keyField={(b) => b.id}
          caption="Work-in-progress batches"
        />
      )}

      {tab === "finished" && (
        <DataTable
          data={MITHAI_CATALOG.slice(0, 30)}
          columns={finishedCols}
          keyField={(r) => r.id}
          onRowClick={(r) =>
            setSelectedItem({
              title: `${r.name} (${r.sku})`,
              detail: `Category: ${r.category} • Margin: ${r.marginPct}% • Shelf life: ${r.shelfLifeHours} hours.`,
            })
          }
          caption="Finished mithai inventory"
        />
      )}

      <Drawer
        open={Boolean(selectedItem)}
        onOpenChange={(o) => !o && setSelectedItem(null)}
        title={selectedItem?.title ?? "Stock Ledger"}
      >
        <p className="text-sm text-muted-foreground">{selectedItem?.detail}</p>
      </Drawer>
    </div>
  );
}
