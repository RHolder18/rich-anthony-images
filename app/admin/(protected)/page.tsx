import { unstable_noStore } from "next/cache";
import { getAdminCounts } from "@/lib/db/admin";
import { getRecentInquiries } from "@/lib/db/inquiries";

export default async function AdminDashboardPage() {
  unstable_noStore();
  const normalizeMessage = (value: string | null) => {
    if (!value) return "";
    if (!/message:/i.test(value)) return value;
    const cleaned = value.split(/message:/i).pop()?.trim();
    return cleaned || value;
  };

  const [counts, inquiries] = await Promise.all([getAdminCounts(), getRecentInquiries(6)]);

  return (
    <main className="flex flex-col gap-14">
      {/* Page header */}
      <div>
        <p className="font-montserrat text-[0.7rem] uppercase tracking-[0.45em] text-white/70">
          Studio
        </p>
        <h1 className="mt-2 font-cormorant text-4xl font-light text-white md:text-5xl">
          Overview
        </h1>
      </div>

      {/* Stat cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Prints", value: counts.products, href: "/admin/products" },
          { label: "Inquiries", value: counts.inquiries, href: "/admin/inquiries" },
          { label: "Slides", value: counts.backgrounds ?? "—", href: "/admin/backgrounds" },
          { label: "Page views", value: counts.pageViews ?? "—", href: "/admin/analytics" },
        ].map(({ label, value, href }) => (
          <a
            key={label}
            href={href}
            className="group flex flex-col gap-5 border border-white/[0.09] bg-white/[0.02] p-8 transition-colors duration-300 hover:border-white/[0.18] hover:bg-white/[0.04]"
          >
            <p className="font-montserrat text-[0.7rem] uppercase tracking-[0.35em] text-white/70 transition-colors group-hover:text-white">
              {label}
            </p>
            <p className="font-cormorant text-4xl text-white">{value}</p>
            <span className="font-montserrat text-[0.7rem] uppercase tracking-[0.3em] text-white/50 transition-colors group-hover:text-white/70">
              Manage →
            </span>
          </a>
        ))}
      </section>

      {/* Recent inquiries */}
      <section>
        <div className="mb-8 flex items-baseline justify-between">
          <h2 className="font-cormorant text-2xl font-light text-white">Recent Inquiries</h2>
          <a
            href="/admin/inquiries"
            className="font-montserrat text-sm uppercase tracking-[0.3em] text-white/70 transition-colors duration-300 hover:text-white"
          >
            View all
          </a>
        </div>

        <div className="divide-y divide-white/[0.09]">
          {inquiries.length === 0 ? (
            <div className="flex flex-col gap-3 py-12 text-center font-montserrat text-base text-zinc-300">
              <p>No inquiries yet.</p>
              <p>When someone fills out your booking form, it will show up here.</p>
            </div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="grid grid-cols-[1fr_auto] gap-6 py-6">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <p className="font-montserrat text-base text-white">{inq.name}</p>
                    {!inq.contacted_at && (
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400/70" />
                    )}
                  </div>
                  <p className="mt-0.5 font-montserrat text-sm text-white/70">{inq.email}</p>
                  <p className="mt-3 font-montserrat text-base leading-relaxed text-zinc-300 line-clamp-2">
                    {normalizeMessage(inq.message)}
                  </p>
                </div>
                <p className="whitespace-nowrap font-montserrat text-sm text-white/70">
                  {new Date(inq.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
