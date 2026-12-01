import { BranchId } from "@/lib/sim/types";

export interface SeedSupplier {
  id: string;
  name: string;
  category: string;
  city: string;
  leadTimeHours: number;
  rating: number;
  lastOrderAmount: number;
}

export interface SeedStaff {
  id: string;
  name: string;
  role: "Manager" | "Cashier" | "Waiter" | "Master Halwai" | "Packer";
  branchId: BranchId;
  shift: string;
  present: boolean;
  shiftSales: number;
  cashVariance: number;
}

export interface SeedCustomer {
  id: string;
  name: string;
  phone: string;
  segment: "new" | "returning" | "high_value" | "lapsed";
  loyaltyPoints: number;
  totalSpent: number;
  lastVisitDaysAgo: number;
  favoriteItem: string;
}

export interface SeedProductionBatch {
  id: string;
  productName: string;
  stationId: string;
  plannedKg: number;
  actualKg: number;
  wastagePct: number;
  efficiencyPct: number;
  qualityApproved: boolean;
  status: "Planned" | "In Progress" | "Quality Check" | "Dispatched";
  supplierLot: string;
}

export const SEED_SUPPLIERS: SeedSupplier[] = [
  {
    id: "sup-01",
    name: "Nandini & Kolar A2 Dairy Co-op",
    category: "A2 Cow Ghee & Khoya",
    city: "Kolar, KA",
    leadTimeHours: 6,
    rating: 4.9,
    lastOrderAmount: 148500,
  },
  {
    id: "sup-02",
    name: "Zantye Cashew & Dry Fruits",
    category: "Goa W180 Cashews & Pistachio",
    city: "Mapusa, GA",
    leadTimeHours: 24,
    rating: 4.8,
    lastOrderAmount: 215000,
  },
  {
    id: "sup-03",
    name: "Pampore Kesar & Cardamom Guild",
    category: "Saffron & Green Cardamom",
    city: "Pampore, JK",
    leadTimeHours: 48,
    rating: 4.9,
    lastOrderAmount: 94000,
  },
  {
    id: "sup-04",
    name: "Mandya Organic Cane Mills",
    category: "Sulphur-free Sugar & Jaggery",
    city: "Mandya, KA",
    leadTimeHours: 12,
    rating: 4.7,
    lastOrderAmount: 68000,
  },
  {
    id: "sup-05",
    name: "Utsav Gold Foil & Eco Boxes",
    category: "Festive Tins & Silver Vark",
    city: "Bengaluru, KA",
    leadTimeHours: 18,
    rating: 4.6,
    lastOrderAmount: 82500,
  },
];

export const SEED_STAFF: SeedStaff[] = [
  { id: "st-01", name: "Ramesh Kulkarni", role: "Master Halwai", branchId: "central-kitchen", shift: "06:00 - 14:00", present: true, shiftSales: 0, cashVariance: 0 },
  { id: "st-02", name: "Lakshmi Narayanan", role: "Master Halwai", branchId: "central-kitchen", shift: "06:00 - 14:00", present: true, shiftSales: 0, cashVariance: 0 },
  { id: "st-03", name: "Suresh Menon", role: "Master Halwai", branchId: "central-kitchen", shift: "07:00 - 15:00", present: true, shiftSales: 0, cashVariance: 0 },
  { id: "st-04", name: "Priya Deshmukh", role: "Packer", branchId: "central-kitchen", shift: "08:00 - 16:00", present: true, shiftSales: 0, cashVariance: 0 },
  { id: "st-05", name: "Arjun Shetty", role: "Waiter", branchId: "indiranagar", shift: "09:00 - 17:00", present: true, shiftSales: 24800, cashVariance: 0 },
  { id: "st-06", name: "Meera Nair", role: "Cashier", branchId: "indiranagar", shift: "09:00 - 17:00", present: true, shiftSales: 68400, cashVariance: -120 },
  { id: "st-07", name: "Deepak Verma", role: "Cashier", branchId: "indiranagar", shift: "09:00 - 17:00", present: true, shiftSales: 54200, cashVariance: 40 },
  { id: "st-08", name: "Kavya Rao", role: "Waiter", branchId: "koramangala", shift: "09:00 - 17:00", present: true, shiftSales: 19600, cashVariance: 0 },
  { id: "st-09", name: "Rohan Joshi", role: "Cashier", branchId: "koramangala", shift: "09:00 - 17:00", present: true, shiftSales: 47900, cashVariance: 0 },
  { id: "st-10", name: "Ananya Iyer", role: "Cashier", branchId: "jayanagar", shift: "09:00 - 17:00", present: true, shiftSales: 61300, cashVariance: 85 },
  { id: "st-11", name: "Vikram Das", role: "Manager", branchId: "indiranagar", shift: "08:30 - 18:30", present: true, shiftSales: 0, cashVariance: 0 },
];

export const SEED_CUSTOMERS: SeedCustomer[] = [
  { id: "cus-01", name: "Shankar Mahadevan", phone: "+91 98450 11234", segment: "high_value", loyaltyPoints: 2480, totalSpent: 48600, lastVisitDaysAgo: 2, favoriteItem: "Kaju Katli (Silver Vark)" },
  { id: "cus-02", name: "Nandita Krishnamurthy", phone: "+91 99001 44521", segment: "returning", loyaltyPoints: 840, totalSpent: 16200, lastVisitDaysAgo: 6, favoriteItem: "Mysore Pak (Pure A2 Ghee)" },
  { id: "cus-03", name: "Siddharth Malhotra", phone: "+91 97412 88910", segment: "lapsed", loyaltyPoints: 620, totalSpent: 12400, lastVisitDaysAgo: 41, favoriteItem: "Royal Assorted Mithai 1kg" },
  { id: "cus-04", name: "Divya Bharadwaj", phone: "+91 96111 23498", segment: "new", loyaltyPoints: 120, totalSpent: 1450, lastVisitDaysAgo: 1, favoriteItem: "Samosa Chaat" },
  { id: "cus-05", name: "Corporate: Infosys Events", phone: "+91 80 2852 0261", segment: "high_value", loyaltyPoints: 8900, totalSpent: 184000, lastVisitDaysAgo: 4, favoriteItem: "Corporate Gold Tin 500g" },
];

export const SEED_PRODUCTION_BATCHES: SeedProductionBatch[] = [
  {
    id: "CK-402",
    productName: "Kaju Katli (Silver Vark)",
    stationId: "station-mixer-2",
    plannedKg: 45,
    actualKg: 44.6,
    wastagePct: 0.9,
    efficiencyPct: 99.1,
    qualityApproved: true,
    status: "Dispatched",
    supplierLot: "ZAN-W180-88",
  },
  {
    id: "CK-403",
    productName: "Mysore Pak (Pure A2 Ghee)",
    stationId: "station-mixer-1",
    plannedKg: 30,
    actualKg: 29.1,
    wastagePct: 1.8,
    efficiencyPct: 97.0,
    qualityApproved: true,
    status: "In Progress",
    supplierLot: "KOL-GHEE-19",
  },
  {
    id: "CK-404",
    productName: "Motichoor Ladoo",
    stationId: "station-fryer-1",
    plannedKg: 25,
    actualKg: 24.0,
    wastagePct: 2.4,
    efficiencyPct: 96.0,
    qualityApproved: false,
    status: "Quality Check",
    supplierLot: "MAN-SUG-42",
  },
  {
    id: "CK-405",
    productName: "Warm Gulab Jamun",
    stationId: "station-stove-1",
    plannedKg: 35,
    actualKg: 0,
    wastagePct: 0,
    efficiencyPct: 100,
    qualityApproved: false,
    status: "Planned",
    supplierLot: "KOL-KHOYA-31",
  },
];
