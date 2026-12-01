"use client";

import { create } from "zustand";
import {
  BranchId,
  DensityMode,
  SimNotification,
  SimScenario,
  SimSpeed,
  ThemeMode,
  UserRole,
} from "@/lib/sim/types";
import { formatSimClock } from "@/lib/format";
import { type DemoAccount } from "@/lib/sim/auth";

const INITIAL_MINUTES = 10 * 60 + 30; // 10:30 AM

const INITIAL_NOTIFICATIONS: SimNotification[] = [
  {
    id: "notif-1",
    title: "Kaju Katli Batch #CK-402 Ready",
    detail: "Central Kitchen cleared 45 kg for dispatch to Indiranagar & Jayanagar.",
    severity: "success",
    timeLabel: "10:18 AM",
    branchId: "central-kitchen",
    read: false,
  },
  {
    id: "notif-2",
    title: "Low Stock: Cow Ghee (A2)",
    detail: "Central Kitchen cold room at 28 kg (below 35 kg reorder threshold).",
    severity: "warning",
    timeLabel: "10:05 AM",
    branchId: "central-kitchen",
    read: false,
  },
  {
    id: "notif-3",
    title: "Table 08 Waiting > 35 mins",
    detail: "Indiranagar Flagship — order #IND-1042 awaiting warm Gulab Jamun plating.",
    severity: "danger",
    timeLabel: "10:24 AM",
    branchId: "indiranagar",
    read: false,
  },
];

export interface SaleRecord {
  id: string;
  timeLabel: string;
  hourSlot: string;
  branchId: BranchId;
  orderType: "dine_in" | "takeaway" | "delivery";
  tableOrRef: string;
  itemsSummary: string;
  paymentMethod: "Cash" | "UPI" | "Card" | "Split";
  status: "Settled" | "Payment Pending";
  total: number;
}

const INITIAL_SALES_HISTORY: SaleRecord[] = [
  { id: "POS-1038", timeLabel: "09:15 AM", hourSlot: "9 AM", branchId: "indiranagar", orderType: "takeaway", tableOrRef: "Counter 01", itemsSummary: "2x Filter Coffee, 1x Mysore Pak 250g", paymentMethod: "UPI", status: "Settled", total: 376 },
  { id: "POS-1039", timeLabel: "10:05 AM", hourSlot: "9 AM", branchId: "indiranagar", orderType: "dine_in", tableOrRef: "Table 04", itemsSummary: "2x Samosa Chaat, 1x Kaju Katli 250g", paymentMethod: "Cash", status: "Settled", total: 567 },
  { id: "POS-1040", timeLabel: "12:30 PM", hourSlot: "12 PM", branchId: "koramangala", orderType: "takeaway", tableOrRef: "Counter 03", itemsSummary: "1x Royal Assorted Mithai 1kg", paymentMethod: "Card", status: "Settled", total: 1355 },
  { id: "POS-1041", timeLabel: "06:15 PM", hourSlot: "6 PM", branchId: "indiranagar", orderType: "takeaway", tableOrRef: "Counter 01", itemsSummary: "2x Diwali Shubh Labh Hamper", paymentMethod: "UPI", status: "Settled", total: 4725 },
  { id: "POS-1042", timeLabel: "06:40 PM", hourSlot: "6 PM", branchId: "jayanagar", orderType: "dine_in", tableOrRef: "Table 02", itemsSummary: "4x Warm Gulab Jamun, 2x Kaju Katli 500g", paymentMethod: "Split", status: "Settled", total: 1533 },
  { id: "POS-1043", timeLabel: "07:10 PM", hourSlot: "6 PM", branchId: "indiranagar", orderType: "delivery", tableOrRef: "Swiggy #882", itemsSummary: "1x Grand Kaju & Dry-Fruit Box 1kg", paymentMethod: "UPI", status: "Settled", total: 1670 },
  { id: "POS-1044", timeLabel: "08:45 PM", hourSlot: "9 PM", branchId: "koramangala", orderType: "takeaway", tableOrRef: "Counter 04", itemsSummary: "2x Badam Halwa 500g, 2x Rasmalai", paymentMethod: "Card", status: "Settled", total: 1733 },
];

interface SimState {
  currentUser: { name: string; email: string; role: UserRole } | null;
  role: UserRole;
  branchId: BranchId;
  theme: ThemeMode;
  density: DensityMode;
  simMinutes: number;
  simDay: number;
  isPlaying: boolean;
  speed: SimSpeed;
  scenario: SimScenario;
  notifications: SimNotification[];
  salesHistory: SaleRecord[];
  aiOpen: boolean;
  searchQuery: string;

  setRole: (role: UserRole) => void;
  loginUser: (account: DemoAccount) => void;
  logoutUser: () => void;
  setBranch: (branchId: BranchId) => void;
  setTheme: (theme: ThemeMode) => void;
  setDensity: (density: DensityMode) => void;
  togglePlay: () => void;
  advanceMinutes: (delta: number) => void;
  setSpeed: (speed: SimSpeed) => void;
  setScenario: (scenario: SimScenario) => void;
  resetSim: () => void;
  markAllNotificationsRead: () => void;
  addSaleRecord: (record: Omit<SaleRecord, "id">) => SaleRecord;
  setAiOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
}

export const useSimStore = create<SimState>((set) => ({
  currentUser: null,
  role: "owner",
  branchId: "all",
  theme: "light",
  density: "owner",
  simMinutes: INITIAL_MINUTES,
  simDay: 1,
  isPlaying: false,
  speed: 1,
  scenario: "normal",
  notifications: INITIAL_NOTIFICATIONS,
  salesHistory: INITIAL_SALES_HISTORY,
  aiOpen: false,
  searchQuery: "",

  setRole: (role) =>
    set((state) => {
      const nextDensity: DensityMode =
        role === "cashier" ? "cashier" : state.density === "cashier" ? "owner" : state.density;
      return { role, density: nextDensity };
    }),

  loginUser: (account) =>
    set({
      currentUser: {
        name: account.name,
        email: account.email,
        role: account.role,
      },
      role: account.role,
      branchId: account.defaultBranch,
      density: account.role === "cashier" ? "cashier" : "owner",
    }),

  logoutUser: () => set({ currentUser: null }),

  setBranch: (branchId) => set({ branchId }),
  setTheme: (theme) => set({ theme }),
  setDensity: (density) => set({ density }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  advanceMinutes: (delta) =>
    set((state) => {
      const total = state.simMinutes + delta;
      const daysAdded = Math.floor(total / 1440);
      const nextMinutes = ((total % 1440) + 1440) % 1440;
      return {
        simMinutes: nextMinutes,
        simDay: state.simDay + daysAdded,
      };
    }),

  setSpeed: (speed) => set({ speed }),

  setScenario: (scenario) =>
    set((state) => {
      const newNotif: SimNotification = {
        id: `notif-${Date.now()}`,
        title: `Scenario switched: ${scenario.replace("_", " ").toUpperCase()}`,
        detail:
          scenario === "diwali_rush"
            ? "Festive gift box demand +180%. Kitchen batch priority elevated."
            : scenario === "upi_outage"
              ? "Primary UPI PSP degraded — POS will hold UPI payments as pending."
              : scenario === "supply_delay"
                ? "Dairy & dry-fruit vendor ETA delayed by 3 hours."
                : "Standard retail and kitchen cadence restored.",
        severity: scenario === "normal" ? "info" : "warning",
        timeLabel: formatSimClock(state.simMinutes),
        branchId: state.branchId,
        read: false,
      };
      return {
        scenario,
        notifications: [newNotif, ...state.notifications].slice(0, 12),
      };
    }),

  resetSim: () =>
    set({
      simMinutes: INITIAL_MINUTES,
      simDay: 1,
      isPlaying: false,
      speed: 1,
      scenario: "normal",
      notifications: INITIAL_NOTIFICATIONS,
    }),

  markAllNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),

  addSaleRecord: (record) => {
    let created!: SaleRecord;
    set((state) => {
      created = {
        ...record,
        id: `POS-${1038 + state.salesHistory.length + 1}`,
      };
      return {
        salesHistory: [created, ...state.salesHistory],
      };
    });
    return created;
  },

  setAiOpen: (aiOpen) => set({ aiOpen }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
}));
