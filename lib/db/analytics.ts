import { unstable_noStore } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface PageViewMetric {
  path: string;
  total: number;
}

export interface DailyViewMetric {
  date: string; // "YYYY-MM-DD"
  total: number;
}

export async function getPageViewTotals(): Promise<PageViewMetric[]> {
  unstable_noStore();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("page_views")
    .select("path")
    .order("created_at", { ascending: false })
    .returns<{ path: string }[]>();

  if (error) {
    throw new Error(`Failed to load page views: ${error.message}`);
  }

  const counts = new Map<string, number>();
  for (const row of data ?? []) {
    counts.set(row.path, (counts.get(row.path) ?? 0) + 1);
  }

  console.log("Fetched page views:", data?.length ?? 0);
  return Array.from(counts.entries()).map(([path, total]) => ({ path, total }));
}

/**
 * Returns daily view counts for the last N days (default 7), from oldest → newest.
 * Days with no views are filled with 0.
 */
export async function getPageViewsByDay(days = 7): Promise<DailyViewMetric[]> {
  unstable_noStore();
  const supabase = await createSupabaseServerClient();

  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  since.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from("page_views")
    .select("created_at")
    .gte("created_at", since.toISOString())
    .returns<{ created_at: string }[]>();

  if (error) {
    throw new Error(`Failed to load daily page views: ${error.message}`);
  }

  // Build a map of date → count
  const counts = new Map<string, number>();
  for (const row of data ?? []) {
    const date = row.created_at.slice(0, 10); // "YYYY-MM-DD"
    counts.set(date, (counts.get(date) ?? 0) + 1);
  }

  // Fill every date in the range, even if zero
  const result: DailyViewMetric[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const date = d.toISOString().slice(0, 10);
    result.push({ date, total: counts.get(date) ?? 0 });
  }

  console.log("Fetched daily page views:", result.length);
  return result;
}
