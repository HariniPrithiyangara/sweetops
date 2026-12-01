"use client";

import * as React from "react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { SEED_STAFF, type SeedStaff } from "@/lib/sim/seed-data";
import { BRANCHES } from "@/lib/sim/types";
import { useSimStore } from "@/stores/useSimStore";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatINR } from "@/lib/format";

export default function StaffPage() {
  const branchId = useSimStore((s) => s.branchId);

  const filtered = React.useMemo(() => {
    if (branchId === "all") return SEED_STAFF;
    return SEED_STAFF.filter((s) => s.branchId === branchId);
  }, [branchId]);

  const cols: ColumnDef<SeedStaff>[] = [
    { key: "name", header: "Staff Member", cell: (s) => <span className="font-semibold">{s.name}</span> },
    { key: "role", header: "Role", cell: (s) => s.role },
    {
      key: "branch",
      header: "Location",
      cell: (s) => BRANCHES.find((b) => b.id === s.branchId)?.shortName ?? s.branchId,
    },
    { key: "shift", header: "Shift", cell: (s) => <span className="tabular-nums">{s.shift}</span> },
    {
      key: "present",
      header: "Attendance",
      cell: (s) => <StatusBadge tone={s.present ? "success" : "danger"} label={s.present ? "On Shift" : "Absent"} />,
    },
    { key: "sales", header: "Shift Sales", align: "right", sortable: true, sortValue: (s) => s.shiftSales, cell: (s) => (s.shiftSales > 0 ? formatINR(s.shiftSales) : "—") },
    {
      key: "variance",
      header: "Cash Variance",
      align: "right",
      cell: (s) =>
        s.role === "Cashier" ? (
          <span className={s.cashVariance < 0 ? "text-danger font-semibold" : "text-foreground"}>
            {s.cashVariance >= 0 ? `+${formatINR(s.cashVariance)}` : formatINR(s.cashVariance)}
          </span>
        ) : (
          "—"
        ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Breadcrumb items={[{ label: "Staff & Shifts" }]} />

      <div>
        <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
          Staff Roster & Cash Variance
        </h1>
        <p className="text-sm text-muted-foreground">
          Multi-outlet shifts, attendance, and per-cashier till reconciliation.
        </p>
      </div>

      <DataTable
        data={filtered}
        columns={cols}
        keyField={(s) => s.id}
        caption="Staff roster and shift sales"
      />
    </div>
  );
}
