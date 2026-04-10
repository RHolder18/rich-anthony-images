import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { path?: string };
    const rawPath = body.path?.trim() ?? "";

    // Validate: must be a URL path starting with /, reasonable length, no traversal
    if (
      !rawPath.startsWith("/") ||
      rawPath.length > 255 ||
      rawPath.includes("..") ||
      !/^[\w\-/.?=&%#]+$/.test(rawPath)
    ) {
      // Silently ignore invalid paths — don't reveal what we accept
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const supabase = createSupabaseAdminClient();
    await supabase.from("page_views").insert({ path: rawPath });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    // Never expose internals to anonymous callers
    return NextResponse.json({ ok: true }, { status: 200 });
  }
}
