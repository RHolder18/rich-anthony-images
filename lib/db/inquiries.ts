import { unstable_noStore } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
  contacted_at: string | null;
}

export async function getRecentInquiries(limit = 5): Promise<InquiryRecord[]> {
  unstable_noStore();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("inquiries")
    .select("id,name,email,message,created_at,contacted_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to load inquiries: ${error.message}`);
  }

  console.log("Fetched inquiries:", data?.length ?? 0);
  return data ?? [];
}
