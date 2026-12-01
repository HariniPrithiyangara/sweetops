"use client";

import * as React from "react";
import {
  Box,
  ChefHat,
  Clock,
  Layers,
  List,
  Maximize2,
  Snowflake,
  Truck,
  User,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { CENTRAL_KITCHEN_SCENE } from "@/lib/scene/kitchen-scene";
import { SceneZone, ZoneStatus } from "@/lib/scene/types";
import {
  selectKitchenEntityLive,
  STATUS_META,
} from "@/lib/sim/kitchen-stations";
import { useSimStore } from "@/stores/useSimStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Drawer } from "@/components/ui/drawer";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { cn } from "@/lib/utils";

const CELL_PX = 64;

function getZoneIcon(type: SceneZone["type"]) {
  switch (type) {
    case "cold-room":
      return Snowflake;
    case "rack":
      return Layers;
    case "door":
      return Truck;
    default:
      return ChefHat;
  }
}

export function Kitchen2DModel() {
  const scenario = useSimStore((s) => s.scenario);
  const [viewMode, setViewMode] = React.useState<"2d" | "2.5d" | "list">("2d");
  const [zoom, setZoom] = React.useState(1);
  const [selectedZoneId, setSelectedZoneId] = React.useState<string | null>(null);
  const [hoveredZoneId, setHoveredZoneId] = React.useState<string | null>(null);
  const [overrides, setOverrides] = React.useState<Record<string, ZoneStatus>>({});
  const [announcement, setAnnouncement] = React.useState("");

  const zones = CENTRAL_KITCHEN_SCENE.zones;
  const svgW = CENTRAL_KITCHEN_SCENE.gridWidth * CELL_PX;
  const svgH = CENTRAL_KITCHEN_SCENE.gridHeight * CELL_PX;

  const enrichedZones = React.useMemo(() => {
    return zones.map((zone) => ({
      zone,
      live: selectKitchenEntityLive(zone.entityId, scenario, overrides),
    }));
  }, [zones, scenario, overrides]);

  const selectedItem = enrichedZones.find((z) => z.zone.id === selectedZoneId) ?? null;
  const hoveredItem = enrichedZones.find((z) => z.zone.id === hoveredZoneId) ?? null;

  const handleSelectZone = (zone: SceneZone) => {
    setSelectedZoneId(zone.id);
    const live = selectKitchenEntityLive(zone.entityId, scenario, overrides);
    setAnnouncement(`${zone.label}, ${live.statusLabel}, ${live.currentBatch}`);
  };

  const handleZoneKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleSelectZone(zones[index]);
      return;
    }
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = (index + 1) % zones.length;
      const el = document.getElementById(`kitchen-zone-${zones[next].id}`);
      el?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (index - 1 + zones.length) % zones.length;
      const el = document.getElementById(`kitchen-zone-${zones[prev].id}`);
      el?.focus();
    } else if (e.key === "Escape") {
      setSelectedZoneId(null);
    }
  };

  const setStationStatus = (entityId: string, status: ZoneStatus) => {
    setOverrides((prev) => ({ ...prev, [entityId]: status }));
    setAnnouncement(`Updated ${entityId} status to ${STATUS_META[status].label}`);
  };

  const listColumns: ColumnDef<(typeof enrichedZones)[number]>[] = [
    {
      key: "label",
      header: "Station / Zone",
      sortable: true,
      sortValue: (r) => r.zone.label,
      cell: (r) => (
        <div>
          <p className="font-semibold text-foreground">{r.zone.label}</p>
          <p className="text-xs text-muted-foreground capitalize">{r.zone.type.replace("-", " ")}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      sortValue: (r) => r.live.statusLabel,
      cell: (r) => (
        <StatusBadge
          tone={STATUS_META[r.live.status].tone}
          label={r.live.statusLabel}
        />
      ),
    },
    {
      key: "batch",
      header: "Current Batch / Stock",
      cell: (r) => <span className="text-sm">{r.live.currentBatch}</span>,
    },
    {
      key: "operator",
      header: "Operator",
      cell: (r) => r.live.operator,
    },
    {
      key: "eta",
      header: "ETA",
      align: "right",
      sortable: true,
      sortValue: (r) => r.live.etaMinutes ?? 999,
      cell: (r) =>
        r.live.etaMinutes === null
          ? "—"
          : r.live.etaMinutes === 0
            ? "Ready"
            : `${r.live.etaMinutes}m`,
    },
  ];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-xl">
              {CENTRAL_KITCHEN_SCENE.name}
            </CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Interactive floor model (12×8m grid) • Arrow keys move between
              stations, Enter inspects.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Switcher */}
            <div
              role="group"
              aria-label="Kitchen map view mode"
              className="inline-flex rounded-[var(--radius-md)] border border-border bg-muted p-0.5 text-xs"
            >
              <button
                type="button"
                onClick={() => setViewMode("2d")}
                aria-pressed={viewMode === "2d"}
                className={cn(
                  "rounded-[var(--radius-sm)] px-2.5 py-1.5 font-semibold transition-colors cursor-pointer",
                  viewMode === "2d"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                2D Plan
              </button>
              <button
                type="button"
                onClick={() => setViewMode("2.5d")}
                aria-pressed={viewMode === "2.5d"}
                className={cn(
                  "inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2.5 py-1.5 font-semibold transition-colors cursor-pointer",
                  viewMode === "2.5d"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                <span>2.5D Iso</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                className={cn(
                  "inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2.5 py-1.5 font-semibold transition-colors cursor-pointer",
                  viewMode === "list"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>List View</span>
              </button>
            </div>

            {/* Zoom Controls */}
            {viewMode !== "list" && (
              <div className="inline-flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
                  aria-label="Zoom out kitchen map"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)))}
                  aria-label="Zoom in kitchen map"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setZoom(1)}
                  aria-label="Reset zoom"
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Status Legend */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {(Object.keys(STATUS_META) as ZoneStatus[]).map((st) => (
            <StatusBadge
              key={st}
              tone={STATUS_META[st].tone}
              label={STATUS_META[st].label}
            />
          ))}
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <div aria-live="polite" className="sr-only">
          {announcement}
        </div>

        {viewMode === "list" ? (
          <DataTable
            data={enrichedZones}
            columns={listColumns}
            keyField={(r) => r.zone.id}
            onRowClick={(r) => handleSelectZone(r.zone)}
            caption="Central kitchen stations and live batch status"
          />
        ) : (
          <div className="relative overflow-auto rounded-[var(--radius-md)] border border-border bg-muted/30 p-4">
            {/* Hover Tooltip */}
            {hoveredItem && (
              <div
                role="status"
                className="pointer-events-none sticky left-2 top-2 z-10 mb-2 inline-flex flex-wrap items-center gap-2 rounded-[var(--radius-sm)] border border-border bg-card px-3 py-1.5 text-xs shadow-md"
              >
                <span className="font-semibold text-foreground">
                  {hoveredItem.zone.label}
                </span>
                <StatusBadge
                  tone={STATUS_META[hoveredItem.live.status].tone}
                  label={hoveredItem.live.statusLabel}
                />
                <span className="text-muted-foreground">
                  {hoveredItem.live.currentBatch}
                </span>
              </div>
            )}

            <div
              className="mx-auto flex items-center justify-center transition-transform duration-200"
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: "center top",
              }}
            >
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className={cn(
                  "w-full max-w-[820px] select-none transition-transform duration-300",
                  viewMode === "2.5d" &&
                    "rotate-[-18deg] skew-x-[16deg] scale-[0.88] py-4"
                )}
                role="img"
                aria-label="Central Mithai Kitchen 2D floor plan"
              >
                {/* Grid background */}
                <defs>
                  <pattern
                    id="kitchen-grid"
                    width={CELL_PX}
                    height={CELL_PX}
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d={`M ${CELL_PX} 0 L 0 0 0 ${CELL_PX}`}
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>

                <rect
                  x={0}
                  y={0}
                  width={svgW}
                  height={svgH}
                  rx={16}
                  fill="var(--surface-card)"
                  stroke="var(--border-strong)"
                  strokeWidth={2}
                />
                <rect
                  x={0}
                  y={0}
                  width={svgW}
                  height={svgH}
                  rx={16}
                  fill="url(#kitchen-grid)"
                  opacity={0.55}
                />

                {/* Flow arrow: Production -> Packing -> Dispatch */}
                <path
                  d={`M ${2.95 * CELL_PX} ${1.8 * CELL_PX} L ${3.45 * CELL_PX} ${1.8 * CELL_PX} M ${5.8 * CELL_PX} ${2.85 * CELL_PX} L ${5.8 * CELL_PX} ${3.55 * CELL_PX} M ${8.7 * CELL_PX} ${4.6 * CELL_PX} L ${9.2 * CELL_PX} ${4.6 * CELL_PX}`}
                  stroke="var(--primary)"
                  strokeWidth={2.5}
                  strokeDasharray="5 4"
                  opacity={0.75}
                />

                {enrichedZones.map(({ zone, live }, idx) => {
                  const x = zone.x * CELL_PX;
                  const y = zone.y * CELL_PX;
                  const w = zone.width * CELL_PX;
                  const h = zone.height * CELL_PX;
                  const meta = STATUS_META[live.status];
                  const isSelected = selectedZoneId === zone.id;
                  const extrude = viewMode === "2.5d" ? zone.height3d * 10 : 0;

                  return (
                    <g
                      key={zone.id}
                      id={`kitchen-zone-${zone.id}`}
                      role="button"
                      tabIndex={0}
                      aria-label={`${zone.label}, ${live.statusLabel}, ${live.currentBatch}${
                        live.etaMinutes !== null ? `, ETA ${live.etaMinutes} minutes` : ""
                      }`}
                      onClick={() => handleSelectZone(zone)}
                      onKeyDown={(e) => handleZoneKeyDown(e, idx)}
                      onMouseEnter={() => setHoveredZoneId(zone.id)}
                      onMouseLeave={() => setHoveredZoneId(null)}
                      className="cursor-pointer focus:outline-none"
                    >
                      {/* 2.5D Extrusion Shadow / Side */}
                      {viewMode === "2.5d" && (
                        <rect
                          x={x + extrude * 0.4}
                          y={y + extrude * 0.6}
                          width={w}
                          height={h}
                          rx={12}
                          fill="var(--border-strong)"
                          opacity={0.45}
                        />
                      )}

                      {/* Zone Card */}
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        rx={12}
                        fill={meta.fill}
                        stroke={isSelected ? "var(--ring)" : meta.stroke}
                        strokeWidth={isSelected ? 3.5 : 2}
                      />

                      {/* Zone Title */}
                      <text
                        x={x + 12}
                        y={y + 24}
                        fill="var(--ink)"
                        fontSize="13"
                        fontWeight="700"
                      >
                        {zone.shortLabel ?? zone.label}
                      </text>

                      {/* Status Pill Text */}
                      <text
                        x={x + 12}
                        y={y + 42}
                        fill="var(--ink-muted)"
                        fontSize="11"
                        fontWeight="600"
                      >
                        {live.statusLabel}
                      </text>

                      {/* Metric / ETA */}
                      {h >= 100 && (
                        <text
                          x={x + 12}
                          y={y + h - 14}
                          fill="var(--ink)"
                          fontSize="11"
                          fontWeight="500"
                        >
                          {live.etaMinutes !== null
                            ? live.etaMinutes === 0
                              ? "Ready now"
                              : `ETA ${live.etaMinutes}m`
                            : live.metricLabel}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        )}
      </CardContent>

      {/* Station Inspector Drawer */}
      <Drawer
        open={Boolean(selectedItem)}
        onOpenChange={(open) => {
          if (!open) setSelectedZoneId(null);
        }}
        title={selectedItem?.zone.label ?? "Station Details"}
        description={
          selectedItem
            ? `Entity ID: ${selectedItem.zone.entityId} • 3D Height: ${selectedItem.zone.height3d}m`
            : undefined
        }
      >
        {selectedItem && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <StatusBadge
                tone={STATUS_META[selectedItem.live.status].tone}
                label={selectedItem.live.statusLabel}
              />
              {selectedItem.live.etaMinutes !== null && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground tabular-nums">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {selectedItem.live.etaMinutes === 0
                    ? "Ready"
                    : `${selectedItem.live.etaMinutes} min left`}
                </span>
              )}
            </div>

            <div className="rounded-[var(--radius-md)] border border-border bg-muted/50 p-3.5 space-y-2">
              <div>
                <p className="text-xs text-muted-foreground">Current Batch / Contents</p>
                <p className="font-semibold text-foreground">
                  {selectedItem.live.currentBatch}
                </p>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-border">
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  {selectedItem.live.operator}
                </span>
                <span className="font-medium text-foreground">
                  {selectedItem.live.metricLabel}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Station Actions
              </h4>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    setStationStatus(selectedItem.zone.entityId, "order_ready")
                  }
                >
                  Mark Batch Ready
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setStationStatus(selectedItem.zone.entityId, "occupied")
                  }
                >
                  Start / Resume Batch
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setStationStatus(selectedItem.zone.entityId, "cleaning")
                  }
                >
                  Sanitize
                </Button>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Recent Events
              </h4>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                {selectedItem.live.recentEvents.map((ev, i) => (
                  <li
                    key={i}
                    className="rounded-[var(--radius-sm)] border border-border bg-card px-3 py-2 text-foreground"
                  >
                    {ev}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Drawer>
    </Card>
  );
}
