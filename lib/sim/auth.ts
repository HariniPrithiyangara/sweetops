import { BranchId, UserRole } from "@/lib/sim/types";

export interface DemoAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  defaultBranch: BranchId;
  landingRoute: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "acc-owner",
    name: "Aarav Deshpande",
    email: "owner@sweetops.in",
    password: "mithai123",
    role: "owner",
    defaultBranch: "all",
    landingRoute: "/",
  },
  {
    id: "acc-manager",
    name: "Vikram Das",
    email: "manager@sweetops.in",
    password: "mithai123",
    role: "manager",
    defaultBranch: "indiranagar",
    landingRoute: "/store-map",
  },
  {
    id: "acc-cashier",
    name: "Meera Nair",
    email: "cashier@sweetops.in",
    password: "mithai123",
    role: "cashier",
    defaultBranch: "indiranagar",
    landingRoute: "/pos",
  },
  {
    id: "acc-inventory",
    name: "Kavitha Rao",
    email: "inventory@sweetops.in",
    password: "mithai123",
    role: "inventory_manager",
    defaultBranch: "central-kitchen",
    landingRoute: "/inventory",
  },
];

export function authenticateDemoUser(
  email: string,
  password: string
): DemoAccount | null {
  const normalized = email.trim().toLowerCase();
  return (
    DEMO_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === normalized && acc.password === password
    ) ?? null
  );
}
