"use client";

import * as React from "react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { SEED_SUPPLIERS, type SeedSupplier } from "@/lib/sim/seed-data";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Stepper } from "@/components/ui/stepper";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/format";

const PO_STEPS = ["Requested", "Ordered", "Received", "Inspected", "Stocked"];

export default function SuppliersPage() {
  const [poStepIdx, setPoStepIdx] = React.useState(2);

  const cols: ColumnDef<SeedSupplier>[] = [
    { key: "name", header: "Supplier", cell: (s) => <span className="font-semibold">{s.name}</span> },
    { key: "category", header: "Category", cell: (s) => s.category },
    { key: "city", header: "Origin", cell: (s) => s.city },
    { key: "lead", header: "Lead Time", align: "right", cell: (s) => `${s.leadTimeHours}h` },
    { key: "rating", header: "Rating", align: "right", cell: (s) => `${s.rating.toFixed(1)} ★` },
    { key: "last", header: "Last PO", align: "right", sortable: true, sortValue: (s) => s.lastOrderAmount, cell: (s) => formatINR(s.lastOrderAmount) },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Breadcrumb items={[{ label: "Suppliers & Purchase Orders" }]} />

      <div>
        <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
          Suppliers & Purchase Orders
        </h1>
        <p className="text-sm text-muted-foreground">
          Verified dairy, cashew, saffron, and packaging vendors.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>Active PO #PO-8842 — Nandini & Kolar A2 Dairy (50 kg Ghee)</CardTitle>
          <Button
            size="sm"
            variant="primary"
            onClick={() => setPoStepIdx((i) => (i + 1) % PO_STEPS.length)}
          >
            Advance Step
          </Button>
        </CardHeader>
        <CardContent>
          <Stepper
            steps={PO_STEPS.map((label, idx) => ({
              id: label,
              label,
              status:
                idx < poStepIdx
                  ? "completed"
                  : idx === poStepIdx
                    ? "current"
                    : "upcoming",
            }))}
          />
        </CardContent>
      </Card>

      <DataTable
        data={SEED_SUPPLIERS}
        columns={cols}
        keyField={(s) => s.id}
        caption="SweetOps 360 suppliers directory"
      />
    </div>
  );
}
