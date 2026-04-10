import { getPageViewTotals, getPageViewsByDay } from "@/lib/db/analytics";
import { buildChartData, computeMetrics, getAnalyticsData } from "@/lib/analytics";
import { prints } from "@/app/prints/prints-data";
import RevenueLineChart from "./RevenueLineChart";
import ViewsBarChart from "./ViewsBarChart";
import AnalyticsDateRange from "./AnalyticsDateRange";

type AnalyticsSearchParams = {
  start?: string;
  end?: string;
};

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams?: AnalyticsSearchParams;
}) {
  const [totals, dailyViews, analyticsData] = await Promise.all([
    getPageViewTotals(),
    getPageViewsByDay(7),
    getAnalyticsData(),
  ]);

  const metrics = computeMetrics(analyticsData.views, analyticsData.orders);
  const todayRange = new Date();
  const startRange = new Date();
  startRange.setDate(todayRange.getDate() - 6);

  const rangeStart = searchParams?.start ? new Date(searchParams.start) : startRange;
  const rangeEnd = searchParams?.end ? new Date(searchParams.end) : todayRange;
  const chartData = buildChartData(analyticsData.views, analyticsData.orders, rangeStart, rangeEnd);

  const max = totals.length > 0 ? Math.max(...totals.map((r) => r.total)) : 1;
  const dailyMax = dailyViews.length > 0 ? Math.max(...dailyViews.map((d) => d.total), 1) : 1;
  const totalViews = totals.reduce((sum, row) => sum + row.total, 0);
  const today = new Date().toISOString().slice(0, 10);
  const todayViews = dailyViews.find((d) => d.date === today)?.total ?? 0;
  const weekViews = dailyViews.reduce((sum, d) => sum + d.total, 0);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
      amount / 100
    );

  const topPages = [...totals].sort((a, b) => b.total - a.total).slice(0, 8);
  const printTitleBySlug = new Map(prints.map((print) => [print.slug, print.title]));
  const printViews = totals
    .filter((row) => row.path.startsWith("/prints/"))
    .map((row) => {
      const slug = row.path.replace("/prints/", "").split("/")[0];
      return { slug, title: printTitleBySlug.get(slug) ?? slug, total: row.total };
    })
    .filter((row) => row.slug)
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);

  const formatDay = (date: string) => {
    const d = new Date(date + "T00:00:00");
    return d.toLocaleDateString("en-US", { weekday: "short" });
  };

  const formatPathLabel = (path: string) => {
    if (path === "/") return "Homepage";
    if (path === "/gallery") return "Gallery";
    if (path === "/prints") return "Prints";
    return path;
  };

  return (
    <main className="flex flex-col gap-14">
      <div>
        <p className="font-montserrat text-[0.7rem] uppercase tracking-[0.45em] text-white/70">
          Site Performance
        </p>
        <h1 className="mt-2 font-cormorant text-4xl font-light text-white">Site Performance</h1>
        <p className="mt-2 font-montserrat text-base text-zinc-300">
          Track how many people visit your site and what content they view.
        </p>
      </div>

      <div className="flex flex-col gap-8">
        {/* Stat row */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "All time", value: metrics.totalViews },
            { label: "This week", value: metrics.weekViews },
            { label: "Today", value: metrics.todayViews },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="flex flex-col gap-3 border border-white/[0.09] bg-white/[0.02] p-6"
            >
              <p className="font-montserrat text-[0.7rem] uppercase tracking-[0.35em] text-white/70">{label}</p>
              <p className="font-cormorant text-4xl text-white">{value}</p>
            </div>
          ))}
        </div>

        {/* Financials */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total revenue", value: formatCurrency(metrics.totalRevenue) },
            { label: "Total refunds", value: formatCurrency(metrics.totalRefunds) },
            { label: "Net revenue", value: formatCurrency(metrics.netRevenue) },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="flex flex-col gap-3 border border-white/[0.09] bg-white/[0.02] p-6"
            >
              <p className="font-montserrat text-[0.7rem] uppercase tracking-[0.35em] text-white/70">{label}</p>
              <p className="font-cormorant text-4xl text-white">{value}</p>
            </div>
          ))}
        </div>

        {/* 7-day bar chart */}
        <div className="border border-white/[0.09] bg-white/[0.02] p-6">
          <p className="mb-6 font-montserrat text-base uppercase tracking-[0.35em] text-white/80">
            Last 7 days
          </p>
          <div className="mb-6">
            <AnalyticsDateRange
              start={rangeStart.toISOString().slice(0, 10)}
              end={rangeEnd.toISOString().slice(0, 10)}
            />
          </div>
          {chartData.length === 0 ? (
            <p className="font-montserrat text-base text-zinc-300">
              No recent activity yet.
            </p>
          ) : (
            <div>
              <ViewsBarChart data={chartData} />
              <RevenueLineChart data={chartData} />
            </div>
          )}
        </div>

        {/* Most viewed pages + most clicked prints */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Top pages */}
          <div className="border border-white/[0.09] bg-white/[0.02] p-6">
            <p className="mb-6 font-montserrat text-[0.7rem] uppercase tracking-[0.35em] text-white/70">
              Most viewed pages
            </p>
            {topPages.length === 0 ? (
              <p className="font-montserrat text-base text-zinc-300">
                No page views recorded yet.
              </p>
            ) : (
              <div className="flex flex-col gap-4">
                {topPages.map((row) => (
                  <div key={row.path} className="grid grid-cols-[1fr_auto] items-center gap-5">
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <span className="truncate font-montserrat text-xs text-white/75">
                        {formatPathLabel(row.path)}
                      </span>
                      <div className="h-px bg-white/[0.08]">
                        <div
                          className="h-px bg-white/50 transition-all duration-700"
                          style={{ width: `${Math.round((row.total / max) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <span className="font-cormorant text-2xl text-white">{row.total}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Most clicked prints */}
          <div className="border border-white/[0.09] bg-white/[0.02] p-6">
            <p className="mb-6 font-montserrat text-[0.7rem] uppercase tracking-[0.35em] text-white/70">
              Most clicked prints
            </p>
            {printViews.length === 0 ? (
              <p className="font-montserrat text-base text-zinc-300">
                No print detail views yet.
              </p>
            ) : (
              <div className="flex flex-col gap-4">
                {printViews.map((row) => (
                  <div key={row.slug} className="grid grid-cols-[1fr_auto] items-center gap-5">
                    <div className="flex min-w-0 flex-col gap-1.5">
                      <span className="truncate font-montserrat text-xs text-white/75">
                        {row.title || row.slug}
                      </span>
                      <div className="h-px bg-white/[0.08]">
                        <div
                          className="h-px bg-white/50 transition-all duration-700"
                          style={{
                            width: `${Math.round((row.total / (printViews[0]?.total || 1)) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                    <span className="font-cormorant text-2xl text-white">{row.total}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

