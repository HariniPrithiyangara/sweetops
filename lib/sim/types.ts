export type UserRole = "owner" | "manager" | "cashier" | "inventory_manager";

export type BranchId =
  | "all"
  | "central-kitchen"
  | "indiranagar"
  | "koramangala"
  | "jayanagar";

export type ThemeMode = "light" | "kitchen-dark";
export type DensityMode = "owner" | "cashier" | "kitchen";
export type SimScenario = "normal" | "diwali_rush" | "supply_delay" | "upi_outage";
export type SimSpeed = 1 | 5 | 15;

export interface BranchInfo {
  id: BranchId;
  name: string;
  shortName: string;
  kind: "all" | "kitchen" | "outlet";
  tablesCount: number;
  countersCount: number;
}

export interface SimNotification {
  id: string;
  title: string;
  detail: string;
  severity: "info" | "warning" | "danger" | "success";
  timeLabel: string;
  branchId: BranchId;
  read: boolean;
}

export const BRANCHES: BranchInfo[] = [
  {
    id: "all",
    name: "All Locations (Chain)",
    shortName: "All Chain",
    kind: "all",
    tablesCount: 24,
    countersCount: 6,
  },
  {
    id: "central-kitchen",
    name: "Central Mithai Kitchen",
    shortName: "Central Kitchen",
    kind: "kitchen",
    tablesCount: 0,
    countersCount: 0,
  },
  {
    id: "indiranagar",
    name: "Indiranagar Flagship",
    shortName: "Indiranagar",
    kind: "outlet",
    tablesCount: 10,
    countersCount: 2,
  },
  {
    id: "koramangala",
    name: "Koramangala Express",
    shortName: "Koramangala",
    kind: "outlet",
    tablesCount: 6,
    countersCount: 2,
  },
  {
    id: "jayanagar",
    name: "Jayanagar Heritage",
    shortName: "Jayanagar",
    kind: "outlet",
    tablesCount: 8,
    countersCount: 2,
  },
];

export const ROLE_LABELS: Record<UserRole, string> = {
  owner: "Owner",
  manager: "Store Manager",
  cashier: "Cashier (POS)",
  inventory_manager: "Inventory Manager",
};

export const SCENARIO_LABELS: Record<SimScenario, string> = {
  normal: "Normal Day",
  diwali_rush: "Diwali Rush",
  supply_delay: "Ghee Supply Delay",
  upi_outage: "UPI Gateway Outage",
};
