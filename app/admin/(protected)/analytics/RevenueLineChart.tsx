"use client";

import {
  LineChart,
  Line,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface RevenuePoint {
  day: string;
  revenue: number;
  refunds: number;
}

interface RevenueLineChartProps {
  data: RevenuePoint[];
}

export default function RevenueLineChart({ data }: RevenueLineChartProps) {
  return (
    <div className="mt-10 h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="day" stroke="#9ca3af" tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              background: "#111",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "6px",
              color: "#fff",
            }}
            formatter={(value) => {
              const numeric = typeof value === "number" ? value : Number(value ?? 0);
              return [`$${numeric.toFixed(2)}`, "Amount"];
            }}
          />
          <Legend
            verticalAlign="top"
            align="right"
            iconType="line"
            formatter={(value) => (
              <span className="font-montserrat text-xs uppercase tracking-[0.2em] text-white/60">
                {value}
              </span>
            )}
          />
          <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} dot={false} />
          <Line type="monotone" dataKey="refunds" stroke="#f97316" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
