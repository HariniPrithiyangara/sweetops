"use client";

import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { useSimStore } from "@/stores/useSimStore";
import { BRANCHES } from "@/lib/sim/types";

interface PhasePlaceholderProps {
  title: string;
  phase: string;
  description: string;
}

export function PhasePlaceholder({
  title,
  phase,
  description,
}: PhasePlaceholderProps) {
  const branchId = useSimStore((s) => s.branchId);
  const branchName =
    BRANCHES.find((b) => b.id === branchId)?.name ?? "All Locations";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Breadcrumb items={[{ label: title }]} />
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-2xl">{title}</CardTitle>
            <StatusBadge tone="saffron" label={phase} />
          </div>
          <CardDescription>
            Active branch context: <strong className="text-foreground">{branchName}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>{description}</p>
          <p className="text-xs">
            This route is wired into the Phase 1 role-aware App Shell and Simulator
            Bar. Full interactive views and simulation data binding will be built
            in {phase}.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
