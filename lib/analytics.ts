import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export interface PageViewRow {
  created_at: string;
}

export interface OrderMetricRow {
  amount: number | null;
  refund_amount?: number | null;
  created_at: string;
}

export interface AnalyticsMetrics {
  totalViews: number;
  weekViews: number;
  todayViews: number;
  totalRevenue: number;
  totalRefunds: number;
  netRevenue: number;
}

export interface ChartPoint {
  day: string;
  views: number;
  revenue: number;
  refunds: number;
}

export async function getAnalyticsData() {
  const supabase = createSupabaseAdminClient() as any;
  const [{ data: views }, { data: orders }] = await Promise.all([
    supabase.from("page_views").select("created_at"),
    supabase.from("orders").select("amount, refund_amount, created_at"),
  ]);

  return {
    views: (views ?? []) as PageViewRow[],
    orders: (orders ?? []) as OrderMetricRow[],
  };
}

export function computeMetrics(views: PageViewRow[], orders: OrderMetricRow[]): AnalyticsMetrics {
  const now = new Date();

  const todayViews = views.filter((view) => {
    return new Date(view.created_at).toDateString() === now.toDateString();
  }).length;

  const weekViews = views.filter((view) => {
    const created = new Date(view.created_at);
    const diffDays = (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays <= 7;
  }).length;

  const totalViews = views.length;
  const totalRevenue = orders.reduce((sum, order) => sum + (order.amount ?? 0), 0);
  const totalRefunds = orders.reduce((sum, order) => sum + (order.refund_amount ?? 0), 0);

  return {
    totalViews,
    weekViews,
    todayViews,
    totalRevenue,
    totalRefunds,
    netRevenue: totalRevenue - totalRefunds,
  };
}

export function buildChartData(
  views: PageViewRow[],
  orders: OrderMetricRow[],
  startDate: Date,
  endDate: Date,
): ChartPoint[] {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const result: ChartPoint[] = [];

  const cursor = new Date(startDate);
  cursor.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);

  while (cursor <= end) {
    const label = days[cursor.getDay()];
    const dayKey = cursor.toDateString();

    const dayViews = views.filter((view) =>
      new Date(view.created_at).toDateString() === dayKey
    ).length;

    const dayRevenue = orders
      .filter((order) => new Date(order.created_at).toDateString() === dayKey)
      .reduce((sum, order) => sum + (order.amount ?? 0), 0);

    const dayRefunds = orders
      .filter((order) => new Date(order.created_at).toDateString() === dayKey)
      .reduce((sum, order) => sum + (order.refund_amount ?? 0), 0);

    result.push({
      day: label,
      views: dayViews,
      revenue: dayRevenue / 100,
      refunds: dayRefunds / 100,
    });

    cursor.setDate(cursor.getDate() + 1);
  }

  return result;
}

export interface AnalyticsDay {
  day: string;
  date: string;
  revenue: number;
  refunds: number;
}

export interface TopProduct {
  label: string;
  revenue: number;
}

export interface AnalyticsSummary {
  totalRevenue: number;
  totalRefunds: number;
  netRevenue: number;
  totalOrders: number;
  totalViews: number;
  conversionRate: number;
  last7Days: AnalyticsDay[];
  topProducts: TopProduct[];
}

interface OrderRow {
  amount: number | null;
  refund_amount?: number | null;
  created_at: string;
  status: string | null;
}

interface OrderItemRow {
  product_title: string | null;
  stripe_price_id: string | null;
  price: number | null;
  quantity: number | null;
}

export async function getAnalytics(): Promise<AnalyticsSummary> {
  const supabase = createSupabaseAdminClient() as any;

  const [{ data: orders, error: ordersError }, { data: views }, { data: items }] =
    await Promise.all([
      supabase
        .from("orders")
        .select("amount, refund_amount, created_at, status"),
      supabase.from("page_views").select("created_at"),
      supabase
        .from("order_items")
        .select("product_title,stripe_price_id,price,quantity"),
    ]);

  if (ordersError) {
    throw new Error(`Failed to load orders for analytics: ${ordersError.message}`);
  }

  const rows = (orders ?? []) as OrderRow[];
  const now = new Date();

  const totalRevenue = rows.reduce((sum, order) => sum + (Number(order.amount) || 0), 0);
  const totalRefunds = rows.reduce(
    (sum, order) => sum + (Number(order.refund_amount) || 0),
    0,
  );
  const netRevenue = totalRevenue - totalRefunds;
  const totalOrders = rows.length;
  const totalViews = (views ?? []).length;
  const conversionRate = totalViews > 0 ? (totalOrders / totalViews) * 100 : 0;

  const last7Days: AnalyticsDay[] = Array.from({ length: 7 }).map((_, i) => {
    const day = new Date();
    day.setDate(now.getDate() - (6 - i));

    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);

    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);

    const dayOrders = rows.filter((order) => {
      const created = new Date(order.created_at);
      return created >= dayStart && created <= dayEnd;
    });

    const revenue = dayOrders.reduce((sum, order) => sum + (Number(order.amount) || 0), 0);
    const refunds = dayOrders.reduce(
      (sum, order) => sum + (Number(order.refund_amount) || 0),
      0,
    );

    return {
      day: dayStart.toLocaleDateString("en-US", { weekday: "short" }),
      date: dayStart.toISOString().slice(0, 10),
      revenue,
      refunds,
    };
  });

  const itemRows = (items ?? []) as OrderItemRow[];
  const productMap = new Map<string, number>();

  for (const item of itemRows) {
    const label = item.product_title || item.stripe_price_id || "Unknown";
    const lineTotal = Number(item.price) || 0;
    productMap.set(label, (productMap.get(label) ?? 0) + lineTotal);
  }

  const topProducts: TopProduct[] = Array.from(productMap.entries())
    .map(([label, revenue]) => ({ label, revenue }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return {
    totalRevenue,
    totalRefunds,
    netRevenue,
    totalOrders,
    totalViews,
    conversionRate,
    last7Days,
    topProducts,
  };
}
