"use client";

import * as React from "react";
import {
  Clock,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  Zap,
} from "lucide-react";
import { useSimStore } from "@/stores/useSimStore";
import {
  SCENARIO_LABELS,
  SimScenario,
  SimSpeed,
} from "@/lib/sim/types";
import { formatSimClock } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SimulatorBar() {
  const {
    simMinutes,
    simDay,
    isPlaying,
    speed,
    scenario,
    togglePlay,
    advanceMinutes,
    setSpeed,
    setScenario,
    resetSim,
  } = useSimStore();

  React.useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      advanceMinutes(speed);
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, speed, advanceMinutes]);

  return (
    <section
      aria-label="Simulation controls"
      className="sticky top-0 z-30 border-b border-border bg-muted/95 px-4 py-2 backdrop-blur-sm lg:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Sim Clock */}
          <div className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-border bg-card px-2.5 py-1 font-semibold text-foreground tabular-nums">
            <Clock className="h-3.5 w-3.5 text-primary-text" aria-hidden="true" />
            <span>{formatSimClock(simMinutes)}</span>
            <span className="text-muted-foreground">• Day {simDay}</span>
          </div>

          {/* Play / Pause */}
          <Button
            variant={isPlaying ? "secondary" : "primary"}
            size="sm"
            onClick={togglePlay}
            aria-pressed={isPlaying}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Play</span>
              </>
            )}
          </Button>

          {/* +1h / +4h */}
          <div className="inline-flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => advanceMinutes(60)}
              title="Advance simulation by 1 hour"
            >
              +1h
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => advanceMinutes(240)}
              title="Advance simulation by 4 hours"
            >
              +4h
            </Button>
          </div>

          {/* Speed selector */}
          <div
            role="group"
            aria-label="Simulation speed"
            className="inline-flex items-center rounded-[var(--radius-sm)] border border-border bg-card p-0.5"
          >
            <FastForward
              className="mx-1.5 h-3.5 w-3.5 text-muted-foreground"
              aria-hidden="true"
            />
            {([1, 5, 15] as SimSpeed[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                aria-pressed={speed === s}
                className={cn(
                  "rounded px-2 py-0.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer",
                  speed === s
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Scenario selector */}
          <div className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-border bg-card px-2 py-1">
            <Zap className="h-3.5 w-3.5 text-primary-text" aria-hidden="true" />
            <label htmlFor="sim-scenario" className="sr-only">
              Simulation scenario
            </label>
            <select
              id="sim-scenario"
              value={scenario}
              onChange={(e) => setScenario(e.target.value as SimScenario)}
              className="bg-transparent text-xs font-semibold text-foreground focus:outline-none cursor-pointer"
            >
              {(Object.keys(SCENARIO_LABELS) as SimScenario[]).map((key) => (
                <option key={key} value={key} className="bg-card text-foreground">
                  {SCENARIO_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          {/* Reset */}
          <Button variant="ghost" size="sm" onClick={resetSim}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
