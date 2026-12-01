"use client";

import * as React from "react";
import { Bot, Database, Send } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { useSimStore } from "@/stores/useSimStore";
import { BRANCHES, SCENARIO_LABELS } from "@/lib/sim/types";
import { formatSimClock } from "@/lib/format";

export function AiAssistantDrawer() {
  const { aiOpen, setAiOpen, branchId, simMinutes, simDay, scenario } =
    useSimStore();
  const [prompt, setPrompt] = React.useState("");

  const activeBranch =
    BRANCHES.find((b) => b.id === branchId)?.name ?? "All Locations";

  return (
    <Drawer
      open={aiOpen}
      onOpenChange={setAiOpen}
      title="SweetOps AI Assistant"
      description="Answers strictly from live simulation records with calculations."
      footer={
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPrompt("");
          }}
          className="flex items-center gap-2"
        >
          <label htmlFor="ai-prompt-input" className="sr-only">
            Ask SweetOps AI
          </label>
          <input
            id="ai-prompt-input"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about sales, wastage, or stock…"
            className="h-9 flex-1 rounded-[var(--radius-md)] border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
          />
          <Button type="submit" size="sm" disabled={!prompt.trim()}>
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ask</span>
          </Button>
        </form>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="rounded-[var(--radius-md)] border border-border bg-muted/50 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <Database className="h-4 w-4 text-secondary" aria-hidden="true" />
              Live Sim Context
            </span>
            <StatusBadge tone="info" label="Phase 1 Shell" />
          </div>
          <dl className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
            <div>
              <dt className="text-muted-foreground">Branch</dt>
              <dd className="font-medium text-foreground">{activeBranch}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Sim Time</dt>
              <dd className="font-medium text-foreground tabular-nums">
                {formatSimClock(simMinutes)} (Day {simDay})
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-muted-foreground">Scenario</dt>
              <dd className="font-medium text-foreground">
                {SCENARIO_LABELS[scenario]}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-[var(--radius-md)] border border-dashed border-border p-4 text-xs text-muted-foreground space-y-2">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Bot className="h-4 w-4 text-primary-text" aria-hidden="true" />
            <span>Query Engine Stubbed (Scheduled for Phase 6)</span>
          </div>
          <p>
            In Phase 6, this assistant will parse questions against the seeded
            Zustand simulation ledger, display step-by-step calculations, and
            link directly to source orders, batches, and supplier POs.
          </p>
        </div>
      </div>
    </Drawer>
  );
}
