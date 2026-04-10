import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function getAdminCounts() {
  const supabase = createSupabaseAdminClient();

  const [
    { count: productCount },
    { count: inquiryCount },
    { count: backgroundCount },
    { count: pageViewCount },
  ] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("inquiries").select("id", { count: "exact", head: true }),
    supabase.from("backgrounds").select("id", { count: "exact", head: true }),
    supabase.from("page_views").select("id", { count: "exact", head: true }),
  ]);

  return {
    products: productCount ?? 0,
    inquiries: inquiryCount ?? 0,
    backgrounds: backgroundCount ?? 0,
    pageViews: pageViewCount ?? 0,
  };
}
