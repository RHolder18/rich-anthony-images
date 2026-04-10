import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export interface OrderItemRow {
  id: string;
  product_title: string | null;
  quantity: number | null;
  price: number | null;
  stripe_line_item_id: string | null;
  stripe_price_id: string | null;
}

export interface OrderRow {
  id: string;
  stripe_session_id: string;
  stripe_payment_intent_id: string | null;
  customer_name: string | null;
  customer_email: string | null;
  shipping_address: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  } | null;
  amount: number | null;
  status: "paid" | "refunded" | string;
  shipped_at: string | null;
  created_at: string;
  order_items?: OrderItemRow[];
}

export async function getOrdersWithItems(): Promise<OrderRow[]> {
  const supabase = createSupabaseAdminClient() as any;
  const { data: orders, error } = await supabase
    .from("orders")
    .select(
      "id,stripe_session_id,stripe_payment_intent_id,customer_name,customer_email,shipping_address,amount,status,shipped_at,created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Fetch orders failed:", {
      error,
      message: error?.message,
      details: error?.details,
      hint: error?.hint,
      code: error?.code,
    });
    return [];
  }

  const list = (orders ?? []) as OrderRow[];
  if (list.length === 0) return list;

  const orderIds = list.map((order) => order.id);
  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("id,order_id,product_title,quantity,price,stripe_line_item_id,stripe_price_id")
    .in("order_id", orderIds);

  if (itemsError) {
    console.error("Fetch order items failed:", {
      error: itemsError,
      message: itemsError?.message,
      details: itemsError?.details,
      hint: itemsError?.hint,
      code: itemsError?.code,
    });
    return list;
  }

  const itemsByOrder = new Map<string, OrderItemRow[]>();
  for (const item of (items ?? []) as Array<OrderItemRow & { order_id: string }>) {
    if (!itemsByOrder.has(item.order_id)) itemsByOrder.set(item.order_id, []);
    itemsByOrder.get(item.order_id)?.push({
      id: item.id,
      product_title: item.product_title ?? null,
      quantity: item.quantity ?? null,
      price: item.price ?? null,
      stripe_line_item_id: item.stripe_line_item_id ?? null,
      stripe_price_id: item.stripe_price_id ?? null,
    });
  }

  return list.map((order) => ({
    ...order,
    order_items: itemsByOrder.get(order.id) ?? [],
  }));
}

export async function getOrderFinancials() {
  const supabase = createSupabaseAdminClient() as any;
  const { data, error } = await supabase.from("orders").select("amount,status");

  if (error) {
    console.error("Fetch order financials failed:", error);
    return {
      totalRevenue: 0,
      totalRefunds: 0,
      netRevenue: 0,
    };
  }

  const rows = (data ?? []) as Array<{ amount: number | null; status: string | null }>;
  const totalRevenue = rows
    .filter((row) => row.status === "paid")
    .reduce((sum, row) => sum + (row.amount ?? 0), 0);
  const totalRefunds = rows
    .filter((row) => row.status === "refunded")
    .reduce((sum, row) => sum + (row.amount ?? 0), 0);

  return {
    totalRevenue,
    totalRefunds,
    netRevenue: totalRevenue - totalRefunds,
  };
}
