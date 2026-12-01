export type ProductCategory =
  | "Kaju & Dry-Fruit"
  | "Ghee & Besan"
  | "Milk & Bengali"
  | "Halwa & Payasam"
  | "Savories & Chaat"
  | "Festive Gift Boxes"
  | "Beverages";

export interface MithaiProduct {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  unitType: "weight" | "piece";
  basePrice: number; // per kg if weight, per piece/box if piece
  shelfLifeHours: number;
  marginPct: number;
  stockKg: number;
  isBestSeller?: boolean;
}

const RAW_ITEMS: Array<[string, ProductCategory, "weight" | "piece", number, number, number, boolean?]> = [
  // Kaju & Dry-Fruit (14)
  ["Kaju Katli (Silver Vark)", "Kaju & Dry-Fruit", "weight", 1200, 168, 42, true],
  ["Kaju Pista Roll", "Kaju & Dry-Fruit", "weight", 1360, 144, 44, true],
  ["Anjeer Badam Barfi", "Kaju & Dry-Fruit", "weight", 1420, 168, 45],
  ["Kaju Kamal", "Kaju & Dry-Fruit", "weight", 1320, 144, 41],
  ["Badam Katli", "Kaju & Dry-Fruit", "weight", 1480, 168, 43],
  ["Pista Lauj", "Kaju & Dry-Fruit", "weight", 1640, 144, 46],
  ["Dry-Fruit Baklava Bites", "Kaju & Dry-Fruit", "weight", 1560, 120, 48, true],
  ["Dates & Walnut Roll", "Kaju & Dry-Fruit", "weight", 1280, 168, 40],
  ["Kaju Kalash", "Kaju & Dry-Fruit", "weight", 1380, 144, 42],
  ["Roasted Almond Praline Barfi", "Kaju & Dry-Fruit", "weight", 1500, 144, 44],
  ["Kaju Gulkand Paan", "Kaju & Dry-Fruit", "weight", 1340, 96, 43],
  ["Pista Badam Crunch", "Kaju & Dry-Fruit", "weight", 1520, 168, 45],
  ["Kaju Anjeer Kalash", "Kaju & Dry-Fruit", "weight", 1460, 144, 43],
  ["Sugar-Free Dry-Fruit Barfi", "Kaju & Dry-Fruit", "weight", 1620, 144, 47],

  // Ghee & Besan (14)
  ["Mysore Pak (Pure A2 Ghee)", "Ghee & Besan", "weight", 950, 120, 38, true],
  ["Motichoor Ladoo", "Ghee & Besan", "weight", 780, 72, 36, true],
  ["Besan Ladoo (Coarse)", "Ghee & Besan", "weight", 820, 168, 39],
  ["Boondi Ladoo", "Ghee & Besan", "weight", 740, 96, 35],
  ["Soan Papdi (Ghee Flaky)", "Ghee & Besan", "weight", 760, 240, 41],
  ["Balushahi (Kesar)", "Ghee & Besan", "weight", 720, 96, 37],
  ["Mohanthal", "Ghee & Besan", "weight", 880, 120, 39],
  ["Doda Barfi", "Ghee & Besan", "weight", 860, 120, 38],
  ["Gond Dry-Fruit Ladoo", "Ghee & Besan", "weight", 1040, 192, 42],
  ["Atta Pinni", "Ghee & Besan", "weight", 920, 168, 40],
  ["Jalebi (Desi Ghee)", "Ghee & Besan", "weight", 680, 12, 44, true],
  ["Imarti (Urad Dal)", "Ghee & Besan", "weight", 740, 24, 41],
  ["Rava Ladoo", "Ghee & Besan", "weight", 760, 120, 37],
  ["Moong Dal Barfi", "Ghee & Besan", "weight", 890, 96, 38],

  // Milk & Bengali (14)
  ["Warm Gulab Jamun", "Milk & Bengali", "piece", 65, 24, 46, true],
  ["Rasmalai (Kesar Pistachio)", "Milk & Bengali", "piece", 85, 24, 48, true],
  ["Malai Peda (Mathura)", "Milk & Bengali", "weight", 840, 72, 39],
  ["Kesar Peda", "Milk & Bengali", "weight", 880, 72, 40],
  ["Kalakand (Danedar)", "Milk & Bengali", "weight", 860, 48, 38, true],
  ["Milk Cake (Alwar)", "Milk & Bengali", "weight", 880, 72, 39],
  ["Rasgulla (Spongy)", "Milk & Bengali", "piece", 55, 36, 45],
  ["Chamcham (Malai)", "Milk & Bengali", "piece", 70, 36, 43],
  ["Sandesh (Nolen Gur)", "Milk & Bengali", "weight", 960, 36, 41],
  ["Kheer Kadam", "Milk & Bengali", "weight", 920, 48, 40],
  ["Malai Ghevar", "Milk & Bengali", "piece", 380, 48, 42],
  ["Chena Toast", "Milk & Bengali", "piece", 75, 36, 44],
  ["Dharwad Peda", "Milk & Bengali", "weight", 840, 96, 38],
  ["Kesar Mawa Barfi", "Milk & Bengali", "weight", 860, 72, 39],

  // Halwa & Payasam (10)
  ["Tirunelveli Wheat Halwa", "Halwa & Payasam", "weight", 820, 120, 41, true],
  ["Badam Halwa (Warm)", "Halwa & Payasam", "weight", 1480, 48, 45, true],
  ["Moong Dal Halwa", "Halwa & Payasam", "weight", 940, 48, 42],
  ["Gajar Ka Halwa", "Halwa & Payasam", "weight", 880, 48, 40],
  ["Karachi Bombay Halwa", "Halwa & Payasam", "weight", 760, 168, 43],
  ["Elaneer Payasam", "Halwa & Payasam", "piece", 140, 18, 46],
  ["Ada Pradhaman", "Halwa & Payasam", "piece", 130, 24, 44],
  ["Pineapple Kesari", "Halwa & Payasam", "weight", 640, 36, 42],
  ["Kozhikodan Black Halwa", "Halwa & Payasam", "weight", 780, 168, 40],
  ["Lauki Halwa", "Halwa & Payasam", "weight", 820, 36, 39],

  // Savories & Chaat (14)
  ["Punjabi Samosa (2 pcs)", "Savories & Chaat", "piece", 70, 8, 52, true],
  ["Samosa Chaat", "Savories & Chaat", "piece", 120, 4, 55, true],
  ["Dahi Papdi Chaat", "Savories & Chaat", "piece", 135, 4, 54],
  ["Raj Kachori", "Savories & Chaat", "piece", 160, 4, 56],
  ["Aloo Tikki Chaat", "Savories & Chaat", "piece", 130, 4, 53],
  ["Pani Puri (6 pcs)", "Savories & Chaat", "piece", 90, 4, 58],
  ["Kaju Mixture (Ghee)", "Savories & Chaat", "weight", 720, 336, 44],
  ["Madras Mixture", "Savories & Chaat", "weight", 580, 336, 42],
  ["Butter Murukku", "Savories & Chaat", "weight", 620, 336, 45],
  ["Ribbon Pakoda", "Savories & Chaat", "weight", 590, 336, 43],
  ["Bikaneri Bhujia", "Savories & Chaat", "weight", 560, 360, 44],
  ["Masala Cashew Roasted", "Savories & Chaat", "weight", 1440, 360, 46],
  ["Dhokla (Khaman Plate)", "Savories & Chaat", "piece", 95, 12, 50],
  ["Kachori (Dal Khasta)", "Savories & Chaat", "piece", 65, 12, 49],

  // Festive Gift Boxes (10)
  ["Royal Assorted Mithai 500g", "Festive Gift Boxes", "piece", 680, 120, 44, true],
  ["Royal Assorted Mithai 1kg", "Festive Gift Boxes", "piece", 1290, 120, 46, true],
  ["Grand Kaju & Dry-Fruit Box 1kg", "Festive Gift Boxes", "piece", 1590, 144, 48],
  ["Diwali Shubh Labh Hamper", "Festive Gift Boxes", "piece", 2250, 144, 50, true],
  ["Corporate Gold Tin 500g", "Festive Gift Boxes", "piece", 790, 144, 45],
  ["Heritage Mysore Pak & Halwa Duo", "Festive Gift Boxes", "piece", 920, 120, 43],
  ["24-Piece Gourmet Baklava & Barfi", "Festive Gift Boxes", "piece", 1380, 120, 47],
  ["Wedding Tambulam Sweet Box", "Festive Gift Boxes", "piece", 540, 96, 42],
  ["Sugar-Free Celebration Box 500g", "Festive Gift Boxes", "piece", 890, 120, 46],
  ["Mini Tasting Box (9 pcs)", "Festive Gift Boxes", "piece", 360, 96, 44],

  // Beverages (8)
  ["Madras Filter Coffee", "Beverages", "piece", 60, 2, 68, true],
  ["Masala Chai (Kulhad)", "Beverages", "piece", 50, 2, 70],
  ["Kesar Badam Milk (Hot)", "Beverages", "piece", 110, 4, 58, true],
  ["Punjabi Kesar Lassi", "Beverages", "piece", 120, 6, 60],
  ["Rose Falooda", "Beverages", "piece", 150, 4, 56],
  ["Mango Lassi", "Beverages", "piece", 130, 6, 58],
  ["Cold Badam Pista Milk", "Beverages", "piece", 125, 12, 57],
  ["Mint Jeera Chaas", "Beverages", "piece", 70, 6, 65],
];

export const MITHAI_CATALOG: MithaiProduct[] = RAW_ITEMS.map(
  ([name, category, unitType, basePrice, shelfLifeHours, marginPct, isBestSeller], idx) => ({
    id: `prod-${String(idx + 1).padStart(3, "0")}`,
    sku: `SO-${String(101 + idx)}`,
    name,
    category,
    unitType,
    basePrice,
    shelfLifeHours,
    marginPct,
    stockKg: unitType === "weight" ? 18 + ((idx * 7) % 45) : 35 + ((idx * 11) % 80),
    isBestSeller,
  })
);
