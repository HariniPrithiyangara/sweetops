"use client";

import * as React from "react";
import {
  Clock,
  CreditCard,
  Flame,
  History,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { MITHAI_CATALOG, ProductCategory } from "@/lib/sim/catalog";
import { useSimStore, type SaleRecord } from "@/stores/useSimStore";
import { formatINR, formatSimClock } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { cn } from "@/lib/utils";

const CATEGORIES: ("All" | ProductCategory)[] = [
  "All",
  "Kaju & Dry-Fruit",
  "Ghee & Besan",
  "Milk & Bengali",
  "Halwa & Payasam",
  "Savories & Chaat",
  "Festive Gift Boxes",
  "Beverages",
];

const WEIGHT_OPTIONS = [
  { label: "100g", factor: 0.1 },
  { label: "250g", factor: 0.25 },
  { label: "500g", factor: 0.5 },
  { label: "1kg", factor: 1 },
];

interface CartLine {
  key: string;
  name: string;
  variant: string;
  unitPrice: number;
  qty: number;
}

function getHourSlot(minutesFromMidnight: number): string {
  const h = Math.floor((((minutesFromMidnight % 1440) + 1440) % 1440) / 60);
  if (h < 11) return "9 AM";
  if (h < 14) return "12 PM";
  if (h < 17) return "3 PM";
  if (h < 20) return "6 PM";
  return "9 PM";
}

export default function PosPage() {
  const {
    scenario,
    searchQuery,
    simMinutes,
    branchId,
    salesHistory,
    addSaleRecord,
  } = useSimStore();

  const [category, setCategory] = React.useState<"All" | ProductCategory>("All");
  const [localSearch, setLocalSearch] = React.useState("");
  const [selectedWeights, setSelectedWeights] = React.useState<Record<string, number>>({});
  const [orderType, setOrderType] = React.useState<"dine_in" | "takeaway" | "delivery">("takeaway");
  const [tableNo, setTableNo] = React.useState("Table 04");
  const [cart, setCart] = React.useState<CartLine[]>([
    { key: "prod-001-250g", name: "Kaju Katli (Silver Vark)", variant: "250g", unitPrice: 300, qty: 2 },
    { key: "prod-015-500g", name: "Mysore Pak (Pure A2 Ghee)", variant: "500g", unitPrice: 475, qty: 1 },
  ]);
  const [paymentMessage, setPaymentMessage] = React.useState<{
    tone: "success" | "warning";
    text: string;
  } | null>(null);

  const query = (localSearch || searchQuery).trim().toLowerCase();

  const filteredProducts = React.useMemo(() => {
    return MITHAI_CATALOG.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (query && !p.name.toLowerCase().includes(query) && !p.sku.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    }).slice(0, 24);
  }, [category, query]);

  // Compute Peak Sales Time, Timing Breakdown, Payment Split & Overall Analysis from all salesHistory
  const salesStats = React.useMemo(() => {
    const slots = ["9 AM", "12 PM", "3 PM", "6 PM", "9 PM"];
    const bySlot: Record<string, { total: number; count: number }> = Object.fromEntries(
      slots.map((s) => [s, { total: 0, count: 0 }])
    );
    const byPayment: Record<string, { total: number; count: number }> = {};
    const byOrderType: Record<string, { total: number; count: number }> = {};

    let totalRevenue = 0;
    let settledRevenue = 0;
    let pendingCount = 0;

    for (const s of salesHistory) {
      totalRevenue += s.total;
      if (s.status === "Payment Pending") {
        pendingCount += 1;
      } else {
        settledRevenue += s.total;
      }
      if (!bySlot[s.hourSlot]) bySlot[s.hourSlot] = { total: 0, count: 0 };
      bySlot[s.hourSlot].total += s.total;
      bySlot[s.hourSlot].count += 1;

      if (!byPayment[s.paymentMethod]) byPayment[s.paymentMethod] = { total: 0, count: 0 };
      byPayment[s.paymentMethod].total += s.total;
      byPayment[s.paymentMethod].count += 1;

      if (!byOrderType[s.orderType]) byOrderType[s.orderType] = { total: 0, count: 0 };
      byOrderType[s.orderType].total += s.total;
      byOrderType[s.orderType].count += 1;
    }

    const timingRows = slots.map((slot) => {
      const entry = bySlot[slot] ?? { total: 0, count: 0 };
      return {
        slot,
        total: entry.total,
        count: entry.count,
        sharePct: totalRevenue > 0 ? (entry.total / totalRevenue) * 100 : 0,
      };
    });

    const peakEntry = [...timingRows].sort((a, b) => b.total - a.total)[0] ?? {
      slot: "6 PM",
      total: 0,
      count: 0,
      sharePct: 0,
    };

    const aov = salesHistory.length > 0 ? Math.round(totalRevenue / salesHistory.length) : 0;

    return {
      totalRevenue,
      settledRevenue,
      count: salesHistory.length,
      aov,
      pendingCount,
      peakSlot: peakEntry.slot,
      peakAmount: peakEntry.total,
      peakSharePct: peakEntry.sharePct,
      timingRows,
      paymentRows: Object.entries(byPayment).map(([method, v]) => ({ method, ...v })),
      orderTypeRows: Object.entries(byOrderType).map(([type, v]) => ({ type, ...v })),
    };
  }, [salesHistory]);

  const addToCart = (prod: (typeof MITHAI_CATALOG)[number]) => {
    const weightIdx = selectedWeights[prod.id] ?? 1;
    const variant = prod.unitType === "weight" ? WEIGHT_OPTIONS[weightIdx].label : "1 pc";
    const unitPrice =
      prod.unitType === "weight"
        ? Math.round(prod.basePrice * WEIGHT_OPTIONS[weightIdx].factor)
        : prod.basePrice;
    const key = `${prod.id}-${variant}`;

    setPaymentMessage(null);
    setCart((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l));
      }
      return [...prev, { key, name: prod.name, variant, unitPrice, qty: 1 }];
    });
  };

  const updateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0)
    );
  };

  const subtotal = cart.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
  const gst = Math.round(subtotal * 0.05);
  const total = subtotal + gst;

  const handlePay = (method: "Cash" | "UPI" | "Card" | "Split") => {
    if (cart.length === 0) return;
    const isUpiPending = method === "UPI" && scenario === "upi_outage";
    const itemsSummary = cart.map((c) => `${c.qty}x ${c.name} (${c.variant})`).join(", ");

    const record = addSaleRecord({
      timeLabel: formatSimClock(simMinutes),
      hourSlot: getHourSlot(simMinutes),
      branchId: branchId === "all" || branchId === "central-kitchen" ? "indiranagar" : branchId,
      orderType,
      tableOrRef: orderType === "dine_in" ? tableNo : orderType === "delivery" ? "Delivery" : "Counter 01",
      itemsSummary,
      paymentMethod: method,
      status: isUpiPending ? "Payment Pending" : "Settled",
      total,
    });

    if (isUpiPending) {
      setPaymentMessage({
        tone: "warning",
        text: `${record.id} saved at ${record.timeLabel} as PAYMENT PENDING (${formatINR(total)}) due to UPI outage.`,
      });
    } else {
      setPaymentMessage({
        tone: "success",
        text: `${record.id} settled at ${record.timeLabel} — ${formatINR(total)} via ${method}.`,
      });
    }
    setCart([]);
  };

  const historyCols: ColumnDef<SaleRecord>[] = [
    { key: "id", header: "Order #", sortable: true, sortValue: (r) => r.id, cell: (r) => <span className="font-semibold tabular-nums">{r.id}</span> },
    { key: "time", header: "Time", sortable: true, sortValue: (r) => r.timeLabel, cell: (r) => <span className="tabular-nums">{r.timeLabel}</span> },
    { key: "ref", header: "Table / Counter", cell: (r) => r.tableOrRef },
    { key: "items", header: "Items", cell: (r) => <span className="text-xs text-muted-foreground line-clamp-1 max-w-[260px]">{r.itemsSummary}</span> },
    { key: "method", header: "Payment", cell: (r) => r.paymentMethod },
    {
      key: "status",
      header: "Status",
      cell: (r) => (
        <StatusBadge
          tone={r.status === "Settled" ? "success" : "warning"}
          label={r.status}
        />
      ),
    },
    { key: "total", header: "Total", align: "right", sortable: true, sortValue: (r) => r.total, cell: (r) => formatINR(r.total) },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Breadcrumb items={[{ label: "POS & Billing" }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-foreground">
            POS & Counter Billing
          </h1>
          <p className="text-xs text-muted-foreground">
            {filteredProducts.length} of {MITHAI_CATALOG.length} catalog SKUs • Clock: {formatSimClock(simMinutes)}
          </p>
        </div>

        {/* Shift & Peak Sales Time Strip */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-border bg-card px-3 py-1.5 font-semibold tabular-nums">
            <Flame className="h-3.5 w-3.5 text-primary-text" aria-hidden="true" />
            <span>Peak Time: {salesStats.peakSlot} ({formatINR(salesStats.peakAmount)})</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-border bg-card px-3 py-1.5 font-semibold tabular-nums">
            <Clock className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            <span>Shift: {salesStats.count} bills • {formatINR(salesStats.totalRevenue)}</span>
          </div>
          <StatusBadge
            tone={scenario === "upi_outage" ? "warning" : "success"}
            label={scenario === "upi_outage" ? "UPI Degraded" : "POS Online"}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left Category Rail */}
        <aside aria-label="Product categories" className="lg:col-span-2 space-y-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "w-full rounded-[var(--radius-md)] px-3 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer",
                category === cat
                  ? "bg-secondary text-secondary-foreground"
                  : "bg-card border border-border text-foreground hover:bg-muted"
              )}
            >
              {cat}
            </button>
          ))}
        </aside>

        {/* Centre Product Grid */}
        <section aria-label="Mithai catalog" className="lg:col-span-6 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Filter mithai by name or SKU…"
              className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-card pl-9 pr-3 text-sm text-foreground focus:border-ring focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredProducts.map((prod) => {
              const weightIdx = selectedWeights[prod.id] ?? 1;
              const displayPrice =
                prod.unitType === "weight"
                  ? Math.round(prod.basePrice * WEIGHT_OPTIONS[weightIdx].factor)
                  : prod.basePrice;

              return (
                <Card key={prod.id} className="flex flex-col justify-between p-3.5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
                        {prod.sku}
                      </span>
                      <StatusBadge
                        tone={prod.stockKg < 25 ? "warning" : "success"}
                        label={`${prod.stockKg} ${prod.unitType === "weight" ? "kg" : "pcs"}`}
                      />
                    </div>
                    <h3 className="mt-1 font-display text-sm font-semibold text-foreground">
                      {prod.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {prod.category}
                    </p>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {prod.unitType === "weight" && (
                      <div className="flex flex-wrap gap-1">
                        {WEIGHT_OPTIONS.map((w, idx) => (
                          <button
                            key={w.label}
                            type="button"
                            onClick={() =>
                              setSelectedWeights((prev) => ({ ...prev, [prod.id]: idx }))
                            }
                            className={cn(
                              "rounded px-2 py-1 text-[11px] font-semibold cursor-pointer",
                              weightIdx === idx
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {w.label}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-semibold text-foreground tabular-nums">
                        {formatINR(displayPrice)}
                      </span>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => addToCart(prod)}
                        className="min-h-[40px]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add</span>
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Right Bill Panel */}
        <aside aria-label="Current bill" className="lg:col-span-4">
          <Card className="sticky top-16">
            <CardHeader className="border-b border-border pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ShoppingBag className="h-4 w-4 text-primary-text" aria-hidden="true" />
                  <span>Current Bill</span>
                </CardTitle>
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCart([])}
                    className="text-xs text-danger hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="mt-2 flex gap-1">
                {(["takeaway", "dine_in", "delivery"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setOrderType(t)}
                    className={cn(
                      "flex-1 rounded-[var(--radius-sm)] py-1.5 text-xs font-semibold capitalize cursor-pointer",
                      orderType === t
                        ? "bg-secondary text-secondary-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {t.replace("_", " ")}
                  </button>
                ))}
              </div>

              {orderType === "dine_in" && (
                <select
                  aria-label="Select table"
                  value={tableNo}
                  onChange={(e) => setTableNo(e.target.value)}
                  className="mt-2 w-full rounded-[var(--radius-sm)] border border-border bg-background px-2.5 py-1.5 text-xs font-medium"
                >
                  {Array.from({ length: 10 }, (_, i) => `Table ${String(i + 1).padStart(2, "0")}`).map(
                    (t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    )
                  )}
                </select>
              )}
            </CardHeader>

            <CardContent className="space-y-4 pt-3">
              {paymentMessage && (
                <div
                  role="status"
                  className={cn(
                    "rounded-[var(--radius-sm)] border p-2.5 text-xs font-medium",
                    paymentMessage.tone === "warning"
                      ? "border-warning/30 bg-warning-bg text-warning-text"
                      : "border-success/30 bg-success-bg text-success-text"
                  )}
                >
                  {paymentMessage.text}
                </div>
              )}

              {cart.length === 0 ? (
                <p className="py-8 text-center text-xs text-muted-foreground">
                  Tap items from the catalog to build a bill.
                </p>
              ) : (
                <ul className="divide-y divide-border max-h-64 overflow-y-auto">
                  {cart.map((line) => (
                    <li key={line.key} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate">{line.name}</p>
                        <p className="text-muted-foreground">
                          {line.variant} • {formatINR(line.unitPrice)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateQty(line.key, -1)}
                          aria-label={`Decrease ${line.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded border border-border hover:bg-muted cursor-pointer"
                        >
                          {line.qty === 1 ? <Trash2 className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                        </button>
                        <span className="w-5 text-center font-semibold tabular-nums">
                          {line.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(line.key, 1)}
                          aria-label={`Increase ${line.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded border border-border hover:bg-muted cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="space-y-1.5 border-t border-border pt-3 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>GST (5% Illustrative)</span>
                  <span className="tabular-nums">{formatINR(gst)}</span>
                </div>
                <div className="flex justify-between font-display text-lg font-semibold text-foreground pt-1">
                  <span>Total</span>
                  <span className="tabular-nums">{formatINR(total)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button size="touch" variant="primary" onClick={() => handlePay("UPI")} disabled={cart.length === 0}>
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  <span>UPI</span>
                </Button>
                <Button size="touch" variant="secondary" onClick={() => handlePay("Cash")} disabled={cart.length === 0}>
                  Cash
                </Button>
                <Button size="md" variant="outline" onClick={() => handlePay("Card")} disabled={cart.length === 0}>
                  Card
                </Button>
                <Button size="md" variant="outline" onClick={() => handlePay("Split")} disabled={cart.length === 0}>
                  Split Pay
                </Button>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Overall POS Sales & Timing Analysis */}
      <section aria-label="Overall POS sales analysis" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Overall POS Sales & Timing Analysis
          </h2>
          <span className="text-xs text-muted-foreground">
            Updates live as every bill is added to history
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Billed
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-foreground tabular-nums">
              {formatINR(salesStats.totalRevenue)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
              {salesStats.count} bills • Settled {formatINR(salesStats.settledRevenue)}
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Avg Order Value (AOV)
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-foreground tabular-nums">
              {formatINR(salesStats.aov)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Across dine-in, takeaway & delivery
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Peak Sales Timing
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-primary-text tabular-nums">
              {salesStats.peakSlot} Window
            </p>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
              {formatINR(salesStats.peakAmount)} ({salesStats.peakSharePct.toFixed(1)}% of sales)
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Payment & Channel Split
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
              {salesStats.paymentRows.map((p) => (
                <span
                  key={p.method}
                  className="rounded-full bg-muted px-2 py-0.5 font-medium text-foreground tabular-nums"
                >
                  {p.method}: {p.count}
                </span>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              {salesStats.orderTypeRows
                .map((o) => `${o.type.replace("_", " ")}: ${o.count}`)
                .join(" • ")}
            </p>
          </Card>
        </div>

        {/* Sales by Timing Breakdown */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Sales by Time Slot (From POS History)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {salesStats.timingRows.map((row) => {
              const isPeak = row.slot === salesStats.peakSlot && row.total > 0;
              return (
                <div key={row.slot} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground flex items-center gap-2">
                      <span>{row.slot}</span>
                      {isPeak && <StatusBadge tone="saffron" label="Peak" />}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {row.count} {row.count === 1 ? "bill" : "bills"} •{" "}
                      <strong className="text-foreground">{formatINR(row.total)}</strong> (
                      {row.sharePct.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-200",
                        isPeak ? "bg-primary" : "bg-secondary/75"
                      )}
                      style={{ width: `${Math.max(row.sharePct, row.total > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </section>

      {/* All Sales History Table */}
      <section aria-label="POS sales history" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
            <History className="h-4 w-4 text-primary-text" aria-hidden="true" />
            <span>POS Sales History ({salesHistory.length} Bills)</span>
          </h2>
          {salesStats.pendingCount > 0 && (
            <StatusBadge
              tone="warning"
              label={`${salesStats.pendingCount} Payment Pending`}
            />
          )}
        </div>
        <DataTable
          data={salesHistory}
          columns={historyCols}
          keyField={(r) => r.id}
          caption="All POS sales history with time and payment status"
        />
      </section>
    </div>
  );
}
