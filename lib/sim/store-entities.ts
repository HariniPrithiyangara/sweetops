import { SceneZone, ZoneStatus } from "@/lib/scene/types";
import { SimScenario } from "@/lib/sim/types";
import { MITHAI_CATALOG } from "@/lib/sim/catalog";
import { SEED_STAFF } from "@/lib/sim/seed-data";
import {
  selectKitchenEntityLive,
  STATUS_META,
} from "@/lib/sim/kitchen-stations";

export type MapLayer =
  | "status"
  | "occupancy"
  | "sales_heat"
  | "queue_wait"
  | "stock_expiry"
  | "staff"
  | "flow";

export interface StoreEntityLive {
  entityId: string;
  status: ZoneStatus;
  statusLabel: string;
  subtitle: string;
  orderId?: string;
  orderItems?: string[];
  prepStatus?: "Idle" | "Preparing" | "Ready" | "Served";
  waiter?: string;
  seatedMinutes?: number;
  billAmount?: number;
  staffName?: string;
  queueLength?: number;
  shiftSales?: number;
  stockPercent?: number;
  expiryRisk?: "Low" | "Medium" | "High";
  salesHeat?: number;
  recentEvents: string[];
}

export const STORE_STATUS_META = {
  ...STATUS_META,
  occupied: {
    label: "Occupied",
    tone: "saffron" as const,
    fill: "rgba(242, 154, 31, 0.22)",
    stroke: "var(--primary)",
  },
  order_ready: {
    label: "Order Ready",
    tone: "info" as const,
    fill: "var(--info-bg)",
    stroke: "var(--info)",
  },
  needs_bill: {
    label: "Needs Bill",
    tone: "warning" as const,
    fill: "var(--warning-bg)",
    stroke: "var(--warning)",
  },
  cleaning: {
    label: "Cleaning",
    tone: "neutral" as const,
    fill: "var(--surface-muted)",
    stroke: "var(--border-strong)",
  },
  out_of_service: {
    label: "Out of Service",
    tone: "danger" as const,
    fill: "var(--danger-bg)",
    stroke: "var(--danger)",
  },
};

const WAITERS = SEED_STAFF.filter((s) => s.role === "Waiter").map((s) => s.name);
const CASHIERS = SEED_STAFF.filter((s) => s.role === "Cashier").map((s) => s.name);

function buildTableOrder(seed: number, tableNum: number) {
  const p1 = MITHAI_CATALOG[(seed + tableNum * 3) % MITHAI_CATALOG.length];
  const p2 = MITHAI_CATALOG[(seed + tableNum * 7 + 14) % MITHAI_CATALOG.length];
  const p3 = MITHAI_CATALOG[74 + (tableNum % 6)]; // beverage

  const price1 = p1.unitType === "weight" ? Math.round(p1.basePrice * 0.25) : p1.basePrice * 2;
  const price2 = p2.unitType === "weight" ? Math.round(p2.basePrice * 0.5) : p2.basePrice;
  const price3 = p3.basePrice * 2;

  const items = [
    `${p1.unitType === "weight" ? "250g" : "2x"} ${p1.name}`,
    `${p2.unitType === "weight" ? "500g" : "1x"} ${p2.name}`,
    `2x ${p3.name}`,
  ];

  return {
    items,
    amount: price1 + price2 + price3,
  };
}

export function selectStoreEntityLive(
  zone: SceneZone,
  scenario: SimScenario,
  overrides: Record<string, ZoneStatus>
): StoreEntityLive {
  const { entityId, type } = zone;

  if (
    entityId.startsWith("station-") ||
    entityId.startsWith("cold-room-") ||
    entityId.startsWith("rack-") ||
    entityId === "door-dispatch"
  ) {
    const k = selectKitchenEntityLive(entityId, scenario, overrides);
    return {
      entityId,
      status: k.status,
      statusLabel: k.statusLabel,
      subtitle: k.currentBatch,
      staffName: k.operator,
      seatedMinutes: k.etaMinutes ?? undefined,
      salesHeat: k.status === "occupied" ? 82 : 48,
      stockPercent: entityId === "cold-room-1" ? 74 : undefined,
      expiryRisk: scenario === "supply_delay" ? "High" : "Low",
      recentEvents: k.recentEvents,
    };
  }

  const seed = entityId
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  if (type === "table") {
    const tableNum = parseInt(entityId.split("-").pop() ?? "1", 10) || 1;
    let defaultStatus: ZoneStatus = "available";
    if (tableNum === 8 && entityId.includes("ind")) {
      defaultStatus = "order_ready";
    } else if (tableNum % 5 === 0) {
      defaultStatus = "needs_bill";
    } else if (tableNum % 4 === 0) {
      defaultStatus = "cleaning";
    } else if (tableNum % 2 === 0 || scenario === "diwali_rush") {
      defaultStatus = tableNum % 3 === 0 ? "order_ready" : "occupied";
    }

    const status = overrides[entityId] ?? defaultStatus;
    const isActive =
      status === "occupied" ||
      status === "order_ready" ||
      status === "needs_bill";
    const order = buildTableOrder(seed, tableNum);
    const waiter = WAITERS[tableNum % WAITERS.length] ?? "Arjun Shetty";
    const seatedMinutes = isActive
      ? tableNum === 8
        ? 42
        : 11 + ((seed * 3) % 27)
      : undefined;
    const prepStatus: StoreEntityLive["prepStatus"] =
      status === "occupied"
        ? "Preparing"
        : status === "order_ready"
          ? "Ready"
          : status === "needs_bill"
            ? "Served"
            : "Idle";

    return {
      entityId,
      status,
      statusLabel: STORE_STATUS_META[status].label,
      subtitle: isActive
        ? `${order.items.length} items • ₹${order.amount.toLocaleString("en-IN")}`
        : status === "cleaning"
          ? "Sanitizing table"
          : `Seats ${zone.capacity ?? 4}`,
      orderId: isActive ? `#ORD-${1030 + seed % 90}` : undefined,
      orderItems: isActive ? order.items : undefined,
      prepStatus,
      waiter: isActive ? waiter : undefined,
      seatedMinutes,
      billAmount: isActive ? order.amount : undefined,
      staffName: isActive ? waiter : undefined,
      salesHeat: isActive ? 74 + (tableNum % 22) : 16,
      recentEvents: isActive
        ? [
            `Order #ORD-${1030 + (seed % 90)} (${prepStatus})`,
            `Assigned to ${waiter}`,
          ]
        : ["Table cleared and ready for guests"],
    };
  }

  if (type === "display-case") {
    const isGheeStall = entityId.includes("ghee") || entityId.includes("heritage");
    const defaultStatus: ZoneStatus =
      scenario === "supply_delay" && isGheeStall
        ? "needs_bill"
        : scenario === "diwali_rush"
          ? "occupied"
          : "available";
    const status = overrides[entityId] ?? defaultStatus;
    const stockPct =
      scenario === "supply_delay" && isGheeStall ? 32 : 76 + (seed % 20);
    const featured = MITHAI_CATALOG.filter((p) => p.isBestSeller)
      .slice(seed % 4, (seed % 4) + 3)
      .map((p) => p.name);

    return {
      entityId,
      status,
      statusLabel:
        status === "needs_bill" ? "Low Tray" : STORE_STATUS_META[status].label,
      subtitle: `${stockPct}% tray fill • ${featured[0] ?? "Assorted Mithai"}`,
      stockPercent: stockPct,
      expiryRisk: stockPct < 40 ? "High" : "Low",
      staffName: "Stall Attendant",
      salesHeat: scenario === "diwali_rush" ? 96 : 74,
      shiftSales: 31200 + (seed % 11) * 1850,
      recentEvents: [
        `Replenished from Central Kitchen Batch #CK-402`,
        `Featured: ${featured.join(", ")}`,
      ],
    };
  }

  if (type === "counter") {
    const queue =
      scenario === "diwali_rush"
        ? 6 + (seed % 4)
        : scenario === "upi_outage"
          ? 5
          : 1 + (seed % 3);
    const defaultStatus: ZoneStatus =
      scenario === "upi_outage" ? "needs_bill" : "occupied";
    const status = overrides[entityId] ?? defaultStatus;
    const cashier = CASHIERS[seed % CASHIERS.length] ?? "Meera Nair";
    const sales = 46500 + (seed % 9) * 3800;

    return {
      entityId,
      status,
      statusLabel:
        scenario === "upi_outage"
          ? "UPI Pending Mode"
          : STORE_STATUS_META[status].label,
      subtitle: `Queue: ${queue} • ₹${sales.toLocaleString("en-IN")}`,
      queueLength: queue,
      shiftSales: sales,
      staffName: cashier,
      salesHeat: Math.min(100, 52 + queue * 8),
      recentEvents: [
        scenario === "upi_outage"
          ? "UPI PSP degraded — holding QR payments as pending"
          : `Active shift (${cashier}) • ${queue} customers in queue`,
      ],
    };
  }

  return {
    entityId,
    status: overrides[entityId] ?? "available",
    statusLabel: STORE_STATUS_META[overrides[entityId] ?? "available"].label,
    subtitle: zone.label,
    salesHeat: 35,
    recentEvents: [`Zone ${zone.label} operational`],
  };
}
