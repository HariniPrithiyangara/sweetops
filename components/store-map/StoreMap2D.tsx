"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Clock,
  CreditCard,
  Flame,
  Layers,
  List,
  Maximize2,
  Package,
  Store,
  User,
  Users,
  Utensils,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { STORE_SCENES, StoreAreaId } from "@/lib/scene/store-scenes";
import { SceneZone, ZoneStatus } from "@/lib/scene/types";
import {
  MapLayer,
  selectStoreEntityLive,
  STORE_STATUS_META,
} from "@/lib/sim/store-entities";
import { useSimStore } from "@/stores/useSimStore";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Drawer } from "@/components/ui/drawer";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { cn } from "@/lib/utils";

const CELL_PX = 60;

const AREA_OPTIONS: { id: StoreAreaId; label: string }[] = [
  { id: "indiranagar", label: "Indiranagar Flagship (10 Tables • 3 Stalls • 2 POS)" },
  { id: "koramangala", label: "Koramangala Express (6 Tables • 2 Stalls • 2 POS)" },
  { id: "jayanagar", label: "Jayanagar Heritage (8 Tables • 2 Stalls • 2 POS)" },
  { id: "central-kitchen", label: "Central Mithai Kitchen" },
];

const LAYER_OPTIONS: { id: MapLayer; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "status", label: "Status", icon: Layers },
  { id: "occupancy", label: "Occupancy", icon: Users },
  { id: "sales_heat", label: "Sales Heat", icon: Flame },
  { id: "queue_wait", label: "Queue & Wait", icon: Clock },
  { id: "stock_expiry", label: "Stock & Expiry", icon: Package },
  { id: "staff", label: "Staff", icon: User },
  { id: "flow", label: "Flow", icon: Store },
];

export function StoreMap2D() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scenario = useSimStore((s) => s.scenario);

  const areaParam = searchParams.get("area") as StoreAreaId | null;
  const zoneParam = searchParams.get("zone");

  const [areaId, setAreaId] = React.useState<StoreAreaId>(
    areaParam && areaParam in STORE_SCENES ? areaParam : "indiranagar"
  );
  const [viewMode, setViewMode] = React.useState<"2d" | "2.5d" | "list">("2d");
  const [layer, setLayer] = React.useState<MapLayer>("status");
  const [zoom, setZoom] = React.useState(1);
  const [selectedZoneId, setSelectedZoneId] = React.useState<string | null>(zoneParam);
  const [hoveredZoneId, setHoveredZoneId] = React.useState<string | null>(null);
  const [overrides, setOverrides] = React.useState<Record<string, ZoneStatus>>({});
  const [announcement, setAnnouncement] = React.useState("");

  const scene = STORE_SCENES[areaId];
  const svgW = scene.gridWidth * CELL_PX;
  const svgH = scene.gridHeight * CELL_PX;

  const enriched = React.useMemo(() => {
    return scene.zones.map((zone) => ({
      zone,
      live: selectStoreEntityLive(zone, scenario, overrides),
    }));
  }, [scene, scenario, overrides]);

  const tableOrders = React.useMemo(
    () => enriched.filter((item) => item.zone.type === "table"),
    [enriched]
  );

  const selectedItem =
    enriched.find((z) => z.zone.id === selectedZoneId || z.zone.entityId === selectedZoneId) ??
    null;
  const hoveredItem = enriched.find((z) => z.zone.id === hoveredZoneId) ?? null;

  const syncUrl = (nextArea: StoreAreaId, nextZone: string | null) => {
    const params = new URLSearchParams();
    params.set("area", nextArea);
    if (nextZone) params.set("zone", nextZone);
    router.replace(`/store-map?${params.toString()}`, { scroll: false });
  };

  const handleAreaChange = (nextArea: StoreAreaId) => {
    setAreaId(nextArea);
    setSelectedZoneId(null);
    syncUrl(nextArea, null);
  };

  const handleSelectZone = (zone: SceneZone) => {
    setSelectedZoneId(zone.id);
    syncUrl(areaId, zone.id);
    const live = selectStoreEntityLive(zone, scenario, overrides);
    setAnnouncement(`${zone.label}, ${live.statusLabel}, ${live.subtitle}`);
  };

  const handleZoneKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleSelectZone(scene.zones[index]);
      return;
    }
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = (index + 1) % scene.zones.length;
      document.getElementById(`store-zone-${scene.zones[next].id}`)?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (index - 1 + scene.zones.length) % scene.zones.length;
      document.getElementById(`store-zone-${scene.zones[prev].id}`)?.focus();
    } else if (e.key === "Escape") {
      setSelectedZoneId(null);
      syncUrl(areaId, null);
    }
  };

  const updateZoneStatus = (entityId: string, status: ZoneStatus) => {
    setOverrides((prev) => ({ ...prev, [entityId]: status }));
    setAnnouncement(`Updated ${entityId} to ${STORE_STATUS_META[status].label}`);
  };

  const getLayerVisual = (
    zone: SceneZone,
    live: ReturnType<typeof selectStoreEntityLive>
  ) => {
    const base = STORE_STATUS_META[live.status];
    if (layer === "sales_heat") {
      const heat = live.salesHeat ?? 20;
      return {
        fill:
          heat >= 80
            ? "rgba(242, 154, 31, 0.45)"
            : heat >= 50
              ? "rgba(242, 154, 31, 0.22)"
              : "var(--surface-muted)",
        stroke: heat >= 80 ? "var(--primary)" : "var(--border-strong)",
        line2: `Heat ${heat}%`,
      };
    }
    if (layer === "queue_wait") {
      const wait = live.queueLength
        ? `Queue ${live.queueLength}`
        : live.seatedMinutes
          ? `${live.seatedMinutes}m seated`
          : "No wait";
      return {
        fill:
          (live.seatedMinutes ?? 0) > 30 || (live.queueLength ?? 0) >= 5
            ? "var(--danger-bg)"
            : base.fill,
        stroke:
          (live.seatedMinutes ?? 0) > 30 || (live.queueLength ?? 0) >= 5
            ? "var(--danger)"
            : base.stroke,
        line2: wait,
      };
    }
    if (layer === "stock_expiry") {
      return {
        fill:
          live.expiryRisk === "High"
            ? "var(--danger-bg)"
            : live.stockPercent !== undefined
              ? "var(--success-bg)"
              : base.fill,
        stroke: live.expiryRisk === "High" ? "var(--danger)" : base.stroke,
        line2:
          live.stockPercent !== undefined
            ? `Stock ${live.stockPercent}%`
            : live.statusLabel,
      };
    }
    if (layer === "staff") {
      return {
        fill: live.staffName ? "var(--info-bg)" : "var(--surface-muted)",
        stroke: live.staffName ? "var(--info)" : "var(--border)",
        line2: live.staffName ?? "Unassigned",
      };
    }
    if (layer === "occupancy") {
      const occupied =
        live.status === "occupied" ||
        live.status === "order_ready" ||
        live.status === "needs_bill";
      return {
        fill: occupied ? "rgba(242, 154, 31, 0.28)" : "var(--success-bg)",
        stroke: occupied ? "var(--primary)" : "var(--success)",
        line2: occupied
          ? `Cap ${zone.capacity ?? "-"} (Busy)`
          : `Cap ${zone.capacity ?? "-"} (Open)`,
      };
    }
    return {
      fill: base.fill,
      stroke: base.stroke,
      line2: live.orderId
        ? `${live.orderId} • ${formatINR(live.billAmount ?? 0)}`
        : live.statusLabel,
    };
  };

  const allZonesColumns: ColumnDef<(typeof enriched)[number]>[] = [
    {
      key: "label",
      header: "Zone / Stall / Table",
      sortable: true,
      sortValue: (r) => r.zone.label,
      cell: (r) => (
        <div>
          <p className="font-semibold text-foreground">{r.zone.label}</p>
          <p className="text-xs text-muted-foreground capitalize">
            {r.zone.type === "display-case"
              ? "Sweet Stall (Shop)"
              : r.zone.type.replace("-", " ")}
          </p>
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
          tone={STORE_STATUS_META[r.live.status].tone}
          label={r.live.statusLabel}
        />
      ),
    },
    {
      key: "order",
      header: "Active Order / Stock",
      cell: (r) => (
        <div className="text-xs">
          <p className="font-medium text-foreground">
            {r.live.orderId ? `${r.live.orderId} (${r.live.prepStatus})` : r.live.subtitle}
          </p>
          {r.live.orderItems && (
            <p className="text-muted-foreground truncate max-w-[260px]">
              {r.live.orderItems.join(", ")}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "staff",
      header: "Staff / Waiter",
      cell: (r) => r.live.staffName ?? "—",
    },
    {
      key: "bill",
      header: "Bill / Shift",
      align: "right",
      sortable: true,
      sortValue: (r) => r.live.billAmount ?? r.live.shiftSales ?? 0,
      cell: (r) =>
        r.live.billAmount
          ? formatINR(r.live.billAmount)
          : r.live.shiftSales
            ? formatINR(r.live.shiftSales)
            : "—",
    },
  ];

  const tableOrderColumns: ColumnDef<(typeof enriched)[number]>[] = [
    {
      key: "table",
      header: "Table",
      sortable: true,
      sortValue: (r) => r.zone.label,
      cell: (r) => <span className="font-semibold">{r.zone.label}</span>,
    },
    {
      key: "status",
      header: "State",
      cell: (r) => (
        <StatusBadge
          tone={STORE_STATUS_META[r.live.status].tone}
          label={r.live.statusLabel}
        />
      ),
    },
    {
      key: "orderId",
      header: "Order #",
      cell: (r) => (
        <span className="font-medium tabular-nums">
          {r.live.orderId ?? "—"}
        </span>
      ),
    },
    {
      key: "items",
      header: "Ordered Items",
      cell: (r) =>
        r.live.orderItems ? (
          <span className="text-xs text-foreground">
            {r.live.orderItems.join(" • ")}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">No active order</span>
        ),
    },
    {
      key: "waiter",
      header: "Waiter / Time",
      cell: (r) =>
        r.live.waiter ? (
          <span className="text-xs tabular-nums">
            {r.live.waiter} ({r.live.seatedMinutes}m)
          </span>
        ) : (
          "—"
        ),
    },
    {
      key: "bill",
      header: "Bill",
      align: "right",
      sortable: true,
      sortValue: (r) => r.live.billAmount ?? 0,
      cell: (r) => (r.live.billAmount ? formatINR(r.live.billAmount) : "—"),
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border space-y-3 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-border bg-background px-3 py-1.5">
                <Store className="h-4 w-4 text-secondary" aria-hidden="true" />
                <label htmlFor="store-area-select" className="sr-only">
                  Select outlet area
                </label>
                <select
                  id="store-area-select"
                  value={areaId}
                  onChange={(e) => handleAreaChange(e.target.value as StoreAreaId)}
                  className="bg-transparent text-sm font-semibold text-foreground focus:outline-none cursor-pointer"
                >
                  {AREA_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id} className="bg-card text-foreground">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <StatusBadge tone="info" label={`${scene.zones.length} Zones`} />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Store map view mode"
                className="inline-flex rounded-[var(--radius-md)] border border-border bg-muted p-0.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("2d")}
                  aria-pressed={viewMode === "2d"}
                  className={cn(
                    "rounded-[var(--radius-sm)] px-2.5 py-1.5 font-semibold cursor-pointer",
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
                    "inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2.5 py-1.5 font-semibold cursor-pointer",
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
                    "inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2.5 py-1.5 font-semibold cursor-pointer",
                    viewMode === "list"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>List View</span>
                </button>
              </div>

              {viewMode !== "list" && (
                <div className="inline-flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
                    aria-label="Zoom out store map"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)))}
                    aria-label="Zoom in store map"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setZoom(1)}
                    aria-label="Reset store map zoom"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* 7 Layer Chips */}
          <div
            role="group"
            aria-label="Map data layers"
            className="flex flex-wrap items-center gap-1.5"
          >
            {LAYER_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = layer === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLayer(opt.id)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer",
                    active
                      ? "border-secondary bg-secondary text-secondary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </CardHeader>

        <CardContent className="p-4">
          <div aria-live="polite" className="sr-only">
            {announcement}
          </div>

          {viewMode === "list" ? (
            <DataTable
              data={enriched}
              columns={allZonesColumns}
              keyField={(r) => r.zone.id}
              onRowClick={(r) => handleSelectZone(r.zone)}
              caption={`${scene.name} zones, sweet stalls, POS counters, and table orders`}
            />
          ) : (
            <div className="relative overflow-auto rounded-[var(--radius-md)] border border-border bg-muted/30 p-4">
              {hoveredItem && (
                <div
                  role="status"
                  className="pointer-events-none sticky left-2 top-2 z-10 mb-2 inline-flex flex-wrap items-center gap-2 rounded-[var(--radius-sm)] border border-border bg-card px-3 py-1.5 text-xs shadow-md"
                >
                  <span className="font-semibold text-foreground">
                    {hoveredItem.zone.label}
                  </span>
                  <StatusBadge
                    tone={STORE_STATUS_META[hoveredItem.live.status].tone}
                    label={hoveredItem.live.statusLabel}
                  />
                  <span className="text-muted-foreground">
                    {hoveredItem.live.orderId
                      ? `${hoveredItem.live.orderId} • ${formatINR(hoveredItem.live.billAmount ?? 0)}`
                      : hoveredItem.live.subtitle}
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
                    "w-full max-w-[920px] select-none transition-transform duration-300",
                    viewMode === "2.5d" &&
                      "rotate-[-16deg] skew-x-[15deg] scale-[0.88] py-4"
                  )}
                  role="img"
                  aria-label={`${scene.name} floor plan`}
                >
                  <defs>
                    <pattern
                      id="store-grid"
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
                    fill="url(#store-grid)"
                    opacity={0.5}
                  />

                  {/* Flow arrows when Flow layer is active */}
                  {layer === "flow" && areaId !== "central-kitchen" && (
                    <path
                      d={`M ${4.2 * CELL_PX} ${8.0 * CELL_PX} L ${4.2 * CELL_PX} ${2.2 * CELL_PX} L ${10.5 * CELL_PX} ${1.5 * CELL_PX}`}
                      fill="none"
                      stroke="var(--primary)"
                      strokeWidth={3}
                      strokeDasharray="6 4"
                      opacity={0.85}
                    />
                  )}

                  {enriched.map(({ zone, live }, idx) => {
                    const x = zone.x * CELL_PX;
                    const y = zone.y * CELL_PX;
                    const w = zone.width * CELL_PX;
                    const h = zone.height * CELL_PX;
                    const vis = getLayerVisual(zone, live);
                    const isSelected = selectedZoneId === zone.id;
                    const extrude = viewMode === "2.5d" ? zone.height3d * 10 : 0;

                    return (
                      <g
                        key={zone.id}
                        id={`store-zone-${zone.id}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${zone.label}, ${live.statusLabel}${
                          live.orderId ? `, order ${live.orderId}` : ""
                        }${live.billAmount ? `, bill ${formatINR(live.billAmount)}` : ""}`}
                        onClick={() => handleSelectZone(zone)}
                        onKeyDown={(e) => handleZoneKeyDown(e, idx)}
                        onMouseEnter={() => setHoveredZoneId(zone.id)}
                        onMouseLeave={() => setHoveredZoneId(null)}
                        className="cursor-pointer focus:outline-none"
                      >
                        {viewMode === "2.5d" && (
                          <rect
                            x={x + extrude * 0.4}
                            y={y + extrude * 0.6}
                            width={w}
                            height={h}
                            rx={zone.type === "table" ? 14 : 10}
                            fill="var(--border-strong)"
                            opacity={0.45}
                          />
                        )}

                        <rect
                          x={x}
                          y={y}
                          width={w}
                          height={h}
                          rx={zone.type === "table" ? 14 : 10}
                          fill={vis.fill}
                          stroke={isSelected ? "var(--ring)" : vis.stroke}
                          strokeWidth={isSelected ? 3.5 : 2}
                        />

                        {/* Sweet stall tray dividers */}
                        {zone.type === "display-case" && (
                          <g opacity={0.35}>
                            <line
                              x1={x + w * 0.33}
                              y1={y + 8}
                              x2={x + w * 0.33}
                              y2={y + h - 8}
                              stroke="var(--ink)"
                              strokeDasharray="3 3"
                            />
                            <line
                              x1={x + w * 0.66}
                              y1={y + 8}
                              x2={x + w * 0.66}
                              y2={y + h - 8}
                              stroke="var(--ink)"
                              strokeDasharray="3 3"
                            />
                          </g>
                        )}

                        <text
                          x={x + 10}
                          y={y + 21}
                          fill="var(--ink)"
                          fontSize="12"
                          fontWeight="700"
                        >
                          {zone.shortLabel ?? zone.label}
                        </text>

                        {h >= 55 && (
                          <text
                            x={x + 10}
                            y={y + 39}
                            fill="var(--ink-muted)"
                            fontSize="10.5"
                            fontWeight="600"
                          >
                            {vis.line2}
                          </text>
                        )}

                        {zone.type === "table" && live.orderItems && h >= 68 && (
                          <text
                            x={x + 10}
                            y={y + h - 10}
                            fill="var(--ink)"
                            fontSize="10"
                            fontWeight="500"
                          >
                            {live.orderItems.length} items • {live.prepStatus}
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
      </Card>

      {/* Table Orders Table (shown for outlet areas) */}
      {tableOrders.length > 0 && (
        <section aria-label="Live table orders" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
              <Utensils className="h-4 w-4 text-primary-text" aria-hidden="true" />
              <span>Table Orders — {scene.name.split("—")[0].trim()}</span>
            </h2>
            <span className="text-xs text-muted-foreground">
              Click any row to inspect or update table status
            </span>
          </div>
          <DataTable
            data={tableOrders}
            columns={tableOrderColumns}
            keyField={(r) => r.zone.id}
            onRowClick={(r) => handleSelectZone(r.zone)}
            caption="Active table orders in selected outlet"
          />
        </section>
      )}

      {/* Inspector Drawer */}
      <Drawer
        open={Boolean(selectedItem)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedZoneId(null);
            syncUrl(areaId, null);
          }
        }}
        title={selectedItem?.zone.label ?? "Zone Details"}
        description={
          selectedItem
            ? `${selectedItem.zone.type.replace("-", " ")} • Entity ${selectedItem.zone.entityId}`
            : undefined
        }
      >
        {selectedItem && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between">
              <StatusBadge
                tone={STORE_STATUS_META[selectedItem.live.status].tone}
                label={selectedItem.live.statusLabel}
              />
              {selectedItem.live.seatedMinutes !== undefined && (
                <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                  {selectedItem.live.seatedMinutes}m elapsed
                </span>
              )}
            </div>

            {/* Table Order Breakdown */}
            {selectedItem.zone.type === "table" && (
              <div className="rounded-[var(--radius-md)] border border-border bg-muted/50 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {selectedItem.live.orderId ?? "No Active Order"}
                  </span>
                  {selectedItem.live.billAmount !== undefined && (
                    <span className="font-display text-base font-semibold text-foreground tabular-nums">
                      {formatINR(selectedItem.live.billAmount)}
                    </span>
                  )}
                </div>
                {selectedItem.live.orderItems ? (
                  <ul className="space-y-1 text-xs text-foreground">
                    {selectedItem.live.orderItems.map((it, i) => (
                      <li key={i} className="flex items-center justify-between">
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Table is currently {selectedItem.live.statusLabel.toLowerCase()}.
                  </p>
                )}
                {selectedItem.live.waiter && (
                  <p className="pt-1 border-t border-border text-xs text-muted-foreground">
                    Waiter: <strong className="text-foreground">{selectedItem.live.waiter}</strong> • Prep:{" "}
                    <strong className="text-foreground">{selectedItem.live.prepStatus}</strong>
                  </p>
                )}
              </div>
            )}

            {/* Sweet Stall / POS Counter Summary */}
            {selectedItem.zone.type !== "table" && (
              <div className="rounded-[var(--radius-md)] border border-border bg-muted/50 p-3.5 space-y-1.5 text-xs">
                <p className="font-semibold text-foreground">
                  {selectedItem.live.subtitle}
                </p>
                {selectedItem.live.staffName && (
                  <p className="text-muted-foreground">
                    Assigned: <strong className="text-foreground">{selectedItem.live.staffName}</strong>
                  </p>
                )}
                {selectedItem.live.shiftSales !== undefined && (
                  <p className="text-muted-foreground tabular-nums">
                    Shift Sales:{" "}
                    <strong className="text-foreground">
                      {formatINR(selectedItem.live.shiftSales)}
                    </strong>
                  </p>
                )}
              </div>
            )}

            {/* Role Actions */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Quick Actions
              </h4>
              {selectedItem.zone.type === "table" ? (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() =>
                      updateZoneStatus(selectedItem.zone.entityId, "order_ready")
                    }
                  >
                    Mark Order Ready
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      updateZoneStatus(selectedItem.zone.entityId, "needs_bill")
                    }
                  >
                    <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Generate Bill</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateZoneStatus(selectedItem.zone.entityId, "cleaning")
                    }
                  >
                    Mark Cleaning
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateZoneStatus(selectedItem.zone.entityId, "available")
                    }
                  >
                    Clear Table
                  </Button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() =>
                      updateZoneStatus(selectedItem.zone.entityId, "available")
                    }
                  >
                    Mark Restocked / Clear
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateZoneStatus(selectedItem.zone.entityId, "occupied")
                    }
                  >
                    Set Busy
                  </Button>
                </div>
              )}
            </div>

            {/* Recent Events */}
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Recent Events
              </h4>
              <ul className="space-y-1.5 text-xs">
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
    </div>
  );
}
