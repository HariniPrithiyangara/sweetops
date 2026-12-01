"use client";

import * as React from "react";
import { Check, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepItem {
  id: string;
  label: string;
  description?: string;
  status: "completed" | "current" | "upcoming" | "error";
}

export interface StepperProps {
  steps: StepItem[];
  onStepClick?: (stepId: string) => void;
  className?: string;
}

export function Stepper({ steps, onStepClick, className }: StepperProps) {
  return (
    <nav aria-label="Progress" className={cn("w-full", className)}>
      <ol className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const isCompleted = step.status === "completed";
          const isCurrent = step.status === "current";
          const isError = step.status === "error";

          return (
            <li
              key={step.id}
              aria-current={isCurrent ? "step" : undefined}
              className={cn("flex items-center gap-2", !isLast && "sm:flex-1")}
            >
              <button
                type="button"
                disabled={!onStepClick}
                onClick={() => onStepClick?.(step.id)}
                className={cn(
                  "flex items-center gap-2.5 text-left rounded-[var(--radius-sm)] p-1 transition-colors",
                  onStepClick ? "cursor-pointer hover:bg-muted/60" : "cursor-default"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums",
                    isCompleted && "border-success bg-success text-white",
                    isCurrent && "border-primary bg-primary text-primary-foreground",
                    isError && "border-danger bg-danger text-white",
                    step.status === "upcoming" &&
                      "border-border bg-muted text-muted-foreground"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : isError ? (
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block text-xs font-semibold",
                      isCurrent ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {step.label}
                  </span>
                  {step.description && (
                    <span className="block text-[11px] text-muted-foreground">
                      {step.description}
                    </span>
                  )}
                </span>
              </button>

              {!isLast && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "hidden h-0.5 flex-1 rounded-full sm:block",
                    isCompleted ? "bg-success" : "bg-border"
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
