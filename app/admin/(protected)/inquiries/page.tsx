import { unstable_noStore } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { markInquiryContacted } from "@/app/actions/admin";
import CopyEmailButton from "@/app/components/admin/CopyEmailButton";
import AdminAutoRefresh from "@/app/components/admin/AdminAutoRefresh";

export default async function AdminInquiriesPage() {
  unstable_noStore();
  const normalizeMessage = (value: string | null) => {
    if (!value) return "";
    if (!/message:/i.test(value)) return value;
    const cleaned = value.split(/message:/i).pop()?.trim();
    return cleaned || value;
  };

  const supabase = createSupabaseAdminClient();
  const { data: inquiries } = await supabase
    .from("inquiries")
    .select("id,name,email,message,created_at,contacted_at")
    .order("created_at", { ascending: false });

  const list = inquiries ?? [];

  return (
    <main className="flex flex-col gap-16">
      <AdminAutoRefresh intervalMs={4000} />
      <div>
        <p className="font-montserrat text-sm uppercase tracking-[0.4em] text-white/70">
          Inquiry Panel
        </p>
        <h1 className="mt-3 font-cormorant text-4xl font-light text-white">
          Client Inquiries
        </h1>
        <p className="mt-2 font-montserrat text-base text-zinc-300">
          These are messages from people requesting bookings through your website.
        </p>
        <p className="mt-2 font-montserrat text-base text-white/70">
          {list.filter((i) => !i.contacted_at).length} pending
        </p>
      </div>

      {list.length === 0 ? (
        <div className="flex flex-col gap-3 py-12 text-center font-montserrat text-sm text-zinc-300">
          <p>No inquiries yet.</p>
          <p>When someone fills out your booking form, it will show up here.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {list.map((inq) => (
            <details
              key={inq.id}
              className="group rounded-lg border border-white/[0.08] bg-white/[0.02] px-6 py-5 transition-colors duration-200 hover:border-white/[0.16]"
            >
              <summary className="grid cursor-pointer list-none grid-cols-[auto_1fr_auto] items-center gap-6 outline-none">
                <span
                  title={inq.contacted_at ? "Contacted" : "Pending"}
                  className={[
                    "h-2 w-2 flex-shrink-0 rounded-full",
                    inq.contacted_at ? "bg-white/25" : "bg-amber-400/90",
                  ].join(" ")}
                />

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-montserrat text-base text-white">{inq.name}</p>
                    <span
                      className={[
                        "font-montserrat text-[0.6rem] uppercase tracking-[0.35em]",
                        inq.contacted_at ? "text-white/70" : "text-amber-400/90",
                      ].join(" ")}
                    >
                      {inq.contacted_at ? "Contacted" : "New"}
                    </span>
                  </div>
                  <p className="mt-1 truncate font-montserrat text-sm text-white/70">
                    {inq.email}
                  </p>
                  <p className="mt-2 line-clamp-2 font-montserrat text-sm text-zinc-300">
                    {normalizeMessage(inq.message)}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2 text-right">
                  <span className="font-montserrat text-[0.65rem] uppercase tracking-[0.35em] text-white/70">
                    {new Date(inq.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <span className="font-montserrat text-sm text-white/70">
                    {inq.contacted_at ? "Followed up" : "Needs reply"}
                  </span>
                </div>
              </summary>

              <div className="mt-6 grid gap-6 border-t border-white/[0.08] pt-6 md:grid-cols-[1fr_auto]">
                <div className="rounded-md border border-white/[0.08] bg-black/30 p-4">
                  <p className="font-montserrat text-base leading-relaxed text-zinc-300">
                    {normalizeMessage(inq.message)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <CopyEmailButton email={inq.email} />
                  {!inq.contacted_at && (
                    <form action={markInquiryContacted}>
                      <input type="hidden" name="id" value={inq.id} />
                      <button
                        type="submit"
                        className="rounded-md border border-white/25 px-4 py-2 font-montserrat text-xs uppercase tracking-[0.3em] text-white/80 transition-colors duration-300 hover:border-white/40 hover:bg-white/10"
                      >
                        Mark contacted
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </details>
          ))}
        </div>
      )}
    </main>
  );
}

