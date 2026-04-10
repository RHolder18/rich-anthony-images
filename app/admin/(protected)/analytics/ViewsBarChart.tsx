"use client";

import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from "recharts";

interface ViewsBarChartProps {
  data: Array<{ day: string; views: number }>;
}

export default function ViewsBarChart({ data }: ViewsBarChartProps) {
  return (
    <div className="mt-12 h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="day" stroke="#aaa" tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              background: "#111",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "6px",
              color: "#fff",
            }}
            cursor={{ fill: "rgba(255,255,255,0.06)" }}
          />
          <Bar dataKey="views" fill="#D4AF37" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
