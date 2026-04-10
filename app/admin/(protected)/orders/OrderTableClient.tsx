"use client";

import { useMemo, useState, useTransition } from "react";
import type { OrderRow } from "../../../../lib/db/orders";
import { markOrderShipped, refundOrder } from "@/app/actions/orders";

interface OrderTableClientProps {
  initialOrders: OrderRow[];
}

const statusStyles: Record<string, string> = {
  paid:     "border-emerald-500/20 bg-emerald-500/10 text-emerald-300/90",
  refunded: "border-rose-500/20   bg-rose-500/10   text-rose-300/90",
  shipped:  "border-sky-400/20    bg-sky-400/10    text-sky-300/90",
  pending:  "border-amber-500/20  bg-amber-500/10  text-amber-300/90",
};

function formatCurrency(amount: number | null) {
  const value = amount ?? 0;
  return `$${(value / 100).toFixed(2)}`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function OrderTableClient({ initialOrders }: OrderTableClientProps) {
  const [orders, setOrders] = useState<OrderRow[]>(initialOrders);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState<{
    type: "ship" | "refund";
    orderId: string;
    title: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesQuery =
        !q ||
        (order.customer_name ?? "").toLowerCase().includes(q) ||
        (order.customer_email ?? "").toLowerCase().includes(q);

      const shipped = Boolean(order.shipped_at);
      const refunded = order.status === "refunded";
      const status = refunded ? "refunded" : shipped ? "shipped" : "paid";

      const matchesFilter =
        filter === "all" ||
        (filter === "paid" && status === "paid") ||
        (filter === "refunded" && status === "refunded") ||
        (filter === "shipped" && status === "shipped");

      return matchesQuery && matchesFilter;
    });
  }, [orders, query, filter]);

  const handleConfirm = (type: "ship" | "refund", orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    setModal({
      type,
      orderId,
      title: type === "ship" ? "Mark this order as shipped?" : "Issue a full refund?",
    });
  };

  const applyOptimistic = (orderId: string, next: Partial<OrderRow>) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, ...next } : order))
    );
  };

  const executeAction = () => {
    if (!modal) return;
    const { type, orderId } = modal;
    setModal(null);

    if (type === "ship") {
      applyOptimistic(orderId, { shipped_at: new Date().toISOString() });
      startTransition(async () => {
        try {
          const fd = new FormData();
          fd.set("id", orderId);
          await markOrderShipped(fd);
        } catch (error) {
          console.error("Mark shipped failed:", error);
          applyOptimistic(orderId, { shipped_at: null });
        }
      });
      return;
    }

    applyOptimistic(orderId, { status: "refunded" });
    startTransition(async () => {
      try {
        const fd = new FormData();
        fd.set("id", orderId);
        await refundOrder(fd);
      } catch (error) {
        console.error("Refund failed:", error);
        applyOptimistic(orderId, { status: "paid" });
      }
    });
  };

  const getStatus = (order: OrderRow) => {
    if (order.status === "refunded") return "refunded";
    if (order.shipped_at) return "shipped";
    return "paid";
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or email"
          className="w-64 border-b border-white/15 bg-transparent pb-2 font-montserrat text-sm text-white placeholder-white/30 transition-colors duration-200 focus:border-white/40 focus:outline-none"
        />
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="border-b border-white/15 bg-transparent pb-2 font-montserrat text-sm text-white/70 transition-colors duration-200 focus:border-white/40 focus:outline-none"
        >
          <option value="all" className="bg-zinc-950">All orders</option>
          <option value="paid" className="bg-zinc-950">Paid</option>
          <option value="refunded" className="bg-zinc-950">Refunded</option>
          <option value="shipped" className="bg-zinc-950">Shipped</option>
        </select>
        {query || filter !== "all" ? (
          <span className="font-montserrat text-[10px] uppercase tracking-[0.3em] text-white/30">
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </span>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 border border-white/[0.07] px-8 py-20 text-center">
          <p className="font-cormorant text-3xl font-light text-white/60">
            No orders yet.
          </p>
          <p className="max-w-md font-montserrat text-sm text-white/30">
            Once a client purchases a print, it will appear here for tracking, shipping, and refunds.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden border border-white/[0.07]">
          <div className="grid grid-cols-[1.6fr_1fr_0.7fr_0.8fr_0.9fr_1fr] gap-4 border-b border-white/[0.07] px-6 py-3.5 font-montserrat text-[9px] uppercase tracking-[0.4em] text-white/30">
            <span>Customer</span>
            <span>Product</span>
            <span>Amount</span>
            <span>Status</span>
            <span>Date</span>
            <span className="text-right">Actions</span>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {filtered.map((order) => {
              const status = getStatus(order);
              const refunded = order.status === "refunded";
              const shipped = Boolean(order.shipped_at);
              const actionDisabled = isPending || refunded || shipped;

              return (
                <details
                  key={order.id}
                  className="group transition-colors duration-200 hover:bg-white/[0.025]"
                >
                  <summary className="grid cursor-pointer list-none grid-cols-[1.6fr_1fr_0.7fr_0.8fr_0.9fr_1fr] items-center gap-4 px-6 py-5 outline-none">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-montserrat text-sm text-white/90">
                        {order.customer_name || "Unnamed customer"}
                      </span>
                      <span className="font-montserrat text-xs text-white/35">
                        {order.customer_email || "No email"}
                      </span>
                    </div>
                    <span className="truncate font-montserrat text-sm text-white/60">
                      {(order.order_items ?? [])
                        .map((item) => item.product_title || "Print")
                        .join(", ") || "Print"}
                    </span>
                    <span className="font-montserrat text-sm text-white/90">
                      {formatCurrency(order.amount)}
                    </span>
                    <span
                      className={[
                        "inline-flex w-fit items-center rounded border px-2 py-0.5 font-montserrat text-[10px] uppercase tracking-[0.25em]",
                        statusStyles[status] ?? statusStyles.paid,
                      ].join(" ")}
                    >
                      {status}
                    </span>
                    <span className="font-montserrat text-sm text-white/40">
                      {formatDate(order.created_at)}
                    </span>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.preventDefault();
                          handleConfirm("ship", order.id);
                        }}
                        disabled={actionDisabled}
                        className="border-b border-white/20 pb-0.5 font-montserrat text-[10px] uppercase tracking-[0.25em] text-white/50 transition-colors duration-200 hover:border-white/50 hover:text-white/80 disabled:cursor-not-allowed disabled:opacity-25"
                      >
                        Ship
                      </button>
                      <span className="text-white/15">·</span>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.preventDefault();
                          handleConfirm("refund", order.id);
                        }}
                        disabled={actionDisabled}
                        className="border-b border-rose-400/20 pb-0.5 font-montserrat text-[10px] uppercase tracking-[0.25em] text-rose-400/50 transition-colors duration-200 hover:border-rose-300/50 hover:text-rose-300/80 disabled:cursor-not-allowed disabled:opacity-25"
                      >
                        Refund
                      </button>
                    </div>
                  </summary>

                  <div className="border-t border-white/[0.07] bg-white/[0.015] px-6 py-5">
                    <div className="grid gap-5 md:grid-cols-2">
                      <div>
                        <p className="font-montserrat text-[9px] uppercase tracking-[0.4em] text-white/25">
                          Order ID
                        </p>
                        <p className="mt-1.5 font-montserrat text-xs text-white/50 tabular-nums">
                          {order.id}
                        </p>
                      </div>
                      <div>
                        <p className="font-montserrat text-[9px] uppercase tracking-[0.4em] text-white/25">
                          Payment Intent
                        </p>
                        <p className="mt-1.5 font-montserrat text-xs text-white/50 tabular-nums">
                          {order.stripe_payment_intent_id || "—"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 border border-white/[0.06] bg-black/20 p-4">
                      <div className="flex flex-col divide-y divide-white/[0.05]">
                        {(order.order_items ?? []).length === 0 ? (
                          <p className="font-montserrat text-xs text-white/30">
                            No line items recorded.
                          </p>
                        ) : (
                          (order.order_items ?? []).map((item) => (
                            <div
                              key={item.id}
                              className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                            >
                              <span className="font-montserrat text-xs text-white/70">
                                {item.product_title || "Print"}
                              </span>
                              <span className="font-montserrat text-xs tabular-nums text-white/40">
                                {item.quantity ?? 1} × {formatCurrency(item.price ?? 0)}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setModal(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-sm border border-white/[0.1] bg-zinc-950 p-8 shadow-2xl">
            <p className="font-cormorant text-3xl font-light text-white">{modal.title}</p>
            <p className="mt-3 font-montserrat text-sm text-white/40">
              This action cannot be undone.
            </p>
            <div className="mt-8 flex items-center justify-end gap-6">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="font-montserrat text-[10px] uppercase tracking-[0.35em] text-white/35 transition-colors hover:text-white/70"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeAction}
                className="border-b border-white/30 pb-0.5 font-montserrat text-[10px] uppercase tracking-[0.35em] text-white/70 transition-colors duration-200 hover:border-white/60 hover:text-white"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
