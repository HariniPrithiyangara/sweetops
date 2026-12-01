import {
  BarChart3,
  ChefHat,
  CreditCard,
  LayoutDashboard,
  Map,
  Package,
  Settings,
  Truck,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { UserRole } from "@/lib/sim/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: UserRole[];
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["owner", "manager", "inventory_manager"],
  },
  {
    href: "/store-map",
    label: "Store Map",
    icon: Map,
    roles: ["owner", "manager", "cashier"],
  },
  {
    href: "/pos",
    label: "POS & Billing",
    icon: CreditCard,
    roles: ["owner", "manager", "cashier"],
  },
  {
    href: "/kitchen",
    label: "Kitchen (KDS)",
    icon: ChefHat,
    roles: ["owner", "manager"],
  },
  {
    href: "/inventory",
    label: "Inventory",
    icon: Package,
    roles: ["owner", "manager", "inventory_manager"],
  },
  {
    href: "/suppliers",
    label: "Suppliers",
    icon: Truck,
    roles: ["owner", "manager", "inventory_manager"],
  },
  {
    href: "/customers",
    label: "Customers",
    icon: Users,
    roles: ["owner", "manager", "cashier"],
  },
  {
    href: "/staff",
    label: "Staff",
    icon: UserCheck,
    roles: ["owner", "manager"],
  },
  {
    href: "/reports",
    label: "Reports",
    icon: BarChart3,
    roles: ["owner", "manager", "inventory_manager"],
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
    roles: ["owner", "manager", "cashier", "inventory_manager"],
  },
];
