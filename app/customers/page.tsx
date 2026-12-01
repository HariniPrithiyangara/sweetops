"use client";

import * as React from "react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { SEED_CUSTOMERS, type SeedCustomer } from "@/lib/sim/seed-data";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Drawer } from "@/components/ui/drawer";
import { formatINR, formatNumberIN } from "@/lib/format";
import { cn } from "@/lib/utils";

const SEGMENTS = [
  { id: "all", label: "All Customers" },
  { id: "high_value", label: "High-Value" },
  { id: "returning", label: "Returning" },
  { id: "new", label: "New" },
  { id: "lapsed", label: "Lapsed 30+ Days" },
] as const;

export default function CustomersPage() {
  const [segment, setSegment] = React.useState<(typeof SEGMENTS)[number]["id"]>("all");
  const [selected, setSelected] = React.useState<SeedCustomer | null>(null);

  const filtered = React.useMemo(() => {
    if (segment === "all") return SEED_CUSTOMERS;
    return SEED_CUSTOMERS.filter((c) => c.segment === segment);
  }, [segment]);

  const cols: ColumnDef<SeedCustomer>[] = [
    { key: "name", header: "Customer", cell: (c) => <span className="font-semibold">{c.name}</span> },
    { key: "phone", header: "Phone", cell: (c) => <span className="tabular-nums">{c.phone}</span> },
    {
      key: "segment",
      header: "Segment",
      cell: (c) => (
        <StatusBadge
          tone={
            c.segment === "high_value"
              ? "saffron"
              : c.segment === "lapsed"
                ? "danger"
                : c.segment === "returning"
                  ? "success"
                  : "info"
          }
          label={c.segment.replace("_", " ")}
        />
      ),
    },
    { key: "points", header: "Loyalty Pts", align: "right", sortable: true, sortValue: (c) => c.loyaltyPoints, cell: (c) => formatNumberIN(c.loyaltyPoints) },
    { key: "spent", header: "Lifetime Spend", align: "right", sortable: true, sortValue: (c) => c.totalSpent, cell: (c) => formatINR(c.totalSpent) },
    { key: "fav", header: "Favorite", cell: (c) => c.favoriteItem },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Breadcrumb items={[{ label: "Customers & Loyalty" }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
            Customers & Loyalty
          </h1>
          <p className="text-sm text-muted-foreground">
            Guest segments, loyalty points, and win-back offers.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SEGMENTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSegment(s.id)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer",
                segment === s.id
                  ? "border-secondary bg-secondary text-secondary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        data={filtered}
        columns={cols}
        keyField={(c) => c.id}
        onRowClick={(c) => setSelected(c)}
        caption="SweetOps 360 customer directory"
      />

      <Drawer
        open={Boolean(selected)}
        onOpenChange={(o) => !o && setSelected(null)}
        title={selected?.name ?? "Customer Profile"}
        description={selected?.phone}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="rounded-[var(--radius-md)] border border-border bg-muted/50 p-3.5 space-y-1.5">
              <p>Favorite: <strong>{selected.favoriteItem}</strong></p>
              <p>Loyalty Points: <strong>{formatNumberIN(selected.loyaltyPoints)} pts</strong></p>
              <p>Last Visit: <strong>{selected.lastVisitDaysAgo} days ago</strong></p>
            </div>
            {selected.segment === "lapsed" && (
              <div className="rounded-[var(--radius-md)] border border-primary/40 bg-primary/15 p-3.5 text-xs">
                <p className="font-semibold text-foreground">Suggested Win-Back Offer</p>
                <p className="mt-1 text-muted-foreground">
                  Send complimentary 100g Kaju Katli tasting voucher on next ₹500+ order.
                </p>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
