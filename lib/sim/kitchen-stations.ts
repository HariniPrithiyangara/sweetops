import { ZoneStatus } from "@/lib/scene/types";
import { SimScenario } from "@/lib/sim/types";

export interface KitchenEntityLive {
  entityId: string;
  status: ZoneStatus;
  statusLabel: string;
  currentBatch: string;
  operator: string;
  etaMinutes: number | null;
  metricLabel: string;
  recentEvents: string[];
}

export const STATUS_META: Record<
  ZoneStatus,
  {
    label: string;
    tone: "success" | "saffron" | "warning" | "danger" | "info" | "neutral";
    fill: string;
    stroke: string;
  }
> = {
  available: {
    label: "Available",
    tone: "success",
    fill: "var(--success-bg)",
    stroke: "var(--success)",
  },
  occupied: {
    label: "Active Batch",
    tone: "saffron",
    fill: "rgba(242, 154, 31, 0.22)",
    stroke: "var(--primary)",
  },
  order_ready: {
    label: "Batch Ready",
    tone: "info",
    fill: "var(--info-bg)",
    stroke: "var(--info)",
  },
  needs_bill: {
    label: "QC Check",
    tone: "warning",
    fill: "var(--warning-bg)",
    stroke: "var(--warning)",
  },
  cleaning: {
    label: "Sanitizing",
    tone: "neutral",
    fill: "var(--surface-muted)",
    stroke: "var(--border-strong)",
  },
  out_of_service: {
    label: "Alert / Hold",
    tone: "danger",
    fill: "var(--danger-bg)",
    stroke: "var(--danger)",
  },
};

export function selectKitchenEntityLive(
  entityId: string,
  scenario: SimScenario,
  overrides: Record<string, ZoneStatus>
): KitchenEntityLive {
  const base: Record<string, KitchenEntityLive> = {
    "station-mixer-1": {
      entityId: "station-mixer-1",
      status: "occupied",
      statusLabel: "Active Batch",
      currentBatch: "Mysore Pak #CK-403 (30 kg)",
      operator: "Ramesh K.",
      etaMinutes: scenario === "diwali_rush" ? 12 : 18,
      metricLabel: "88°C • 65% done",
      recentEvents: [
        "10:15 AM — Added 14 kg Cow Ghee (Batch #G-19)",
        "10:02 AM — Besan roasting started",
      ],
    },
    "station-mixer-2": {
      entityId: "station-mixer-2",
      status: "order_ready",
      statusLabel: "Batch Ready",
      currentBatch: "Kaju Katli #CK-402 (45 kg)",
      operator: "Lakshmi N.",
      etaMinutes: 0,
      metricLabel: "Ready for sheet rolling",
      recentEvents: [
        "10:22 AM — Sugar syrup folded cleanly",
        "09:50 AM — Goa Cashew W180 paste milled",
      ],
    },
    "station-fryer-1": {
      entityId: "station-fryer-1",
      status: scenario === "supply_delay" ? "out_of_service" : "occupied",
      statusLabel: scenario === "supply_delay" ? "Alert / Hold" : "Active Batch",
      currentBatch: "Motichoor Boondi #CK-404 (25 kg)",
      operator: "Suresh M.",
      etaMinutes: scenario === "supply_delay" ? null : 24,
      metricLabel:
        scenario === "supply_delay"
          ? "Paused: Awaiting A2 Ghee delivery"
          : "165°C • Ghee Kadhai",
      recentEvents: [
        scenario === "supply_delay"
          ? "10:20 AM — Hold placed due to ghee reserve < 30 kg"
          : "10:12 AM — Boondi frying batch #2 started",
      ],
    },
    "station-stove-1": {
      entityId: "station-stove-1",
      status: "cleaning",
      statusLabel: "Sanitizing",
      currentBatch: "Standby (Next: Gulab Jamun #CK-405)",
      operator: "Anita R.",
      etaMinutes: 8,
      metricLabel: "CIP rinse cycle",
      recentEvents: ["10:25 AM — Chashni vat drained & steaming"],
    },
    "station-packing-1": {
      entityId: "station-packing-1",
      status: scenario === "diwali_rush" ? "needs_bill" : "occupied",
      statusLabel: scenario === "diwali_rush" ? "QC Check" : "Active Batch",
      currentBatch: "Festive 500g Assorted Boxes (120 units)",
      operator: "Priya & Team (3)",
      etaMinutes: 14,
      metricLabel: "84 / 120 boxes sealed",
      recentEvents: [
        "10:21 AM — Silver vark & batch QR labels applied",
        "10:05 AM — Indiranagar priority tray loaded",
      ],
    },
    "cold-room-1": {
      entityId: "cold-room-1",
      status: scenario === "supply_delay" ? "needs_bill" : "available",
      statusLabel: scenario === "supply_delay" ? "Low Reserve" : "Available",
      currentBatch: "Khoya 140 kg • A2 Ghee 28 kg",
      operator: "Automated Sensor",
      etaMinutes: null,
      metricLabel: "3.8°C • 74% capacity",
      recentEvents: ["10:05 AM — Low-stock alert: Cow Ghee (28 kg)"],
    },
    "rack-dispatch-1": {
      entityId: "rack-dispatch-1",
      status: "order_ready",
      statusLabel: "Batch Ready",
      currentBatch: "3 Outlet Crates (IND, KOR, JAY)",
      operator: "Vikram D.",
      etaMinutes: 5,
      metricLabel: "Van departs 10:45 AM",
      recentEvents: ["10:26 AM — Indiranagar crate #114 staged"],
    },
    "door-dispatch": {
      entityId: "door-dispatch",
      status: "available",
      statusLabel: "Clear",
      currentBatch: "Insulated Van KA-01-MH-4421",
      operator: "Driver: Karthik",
      etaMinutes: 15,
      metricLabel: "Loading bay open",
      recentEvents: ["10:15 AM — Van pre-chilled to 16°C"],
    },
  };

  const item = base[entityId] ?? {
    entityId,
    status: "available" as ZoneStatus,
    statusLabel: "Available",
    currentBatch: "Idle",
    operator: "Unassigned",
    etaMinutes: null,
    metricLabel: "Nominal",
    recentEvents: [],
  };

  const override = overrides[entityId];
  if (override) {
    return {
      ...item,
      status: override,
      statusLabel: STATUS_META[override].label,
    };
  }

  return item;
}
