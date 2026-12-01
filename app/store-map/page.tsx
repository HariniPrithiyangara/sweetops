import * as React from "react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { StoreMap2D } from "@/components/store-map/StoreMap2D";
import { StatusBadge } from "@/components/ui/status-badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function StoreMapPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Breadcrumb items={[{ label: "Store Map (2D / 2.5D)" }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Store Map — Sweet Shop, Counters & Tables
            </h1>
            <StatusBadge tone="saffron" label="2D / 2.5D + Table Orders" />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Unified scene across 3 outlets (24 tables, 7 sweet stalls, 6 POS
            counters) and the Central Kitchen. On-demand 3D R3F renderer lands in
            Phase 7.
          </p>
        </div>
      </div>

      <React.Suspense fallback={<Skeleton className="h-[520px] w-full" />}>
        <StoreMap2D />
      </React.Suspense>
    </div>
  );
}
