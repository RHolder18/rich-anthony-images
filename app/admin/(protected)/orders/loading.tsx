import React from "react";

export default function OrdersLoading() {
  return (
    <main className="flex flex-col gap-16">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={`card-${index}`}
            className="h-28 rounded-lg border border-white/[0.09] bg-white/[0.02]"
          >
            <div className="skeleton h-full w-full rounded-lg" />
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-white/[0.08] bg-white/[0.02]">
        <div className="grid grid-cols-[1.4fr_1fr_0.7fr_0.7fr_0.9fr_0.9fr] gap-4 border-b border-white/[0.08] px-6 py-3 text-[0.6rem] uppercase tracking-[0.3em] text-white/70">
          <span>Customer</span>
          <span>Product</span>
          <span>Amount</span>
          <span>Status</span>
          <span>Date</span>
          <span className="text-right">Actions</span>
        </div>
        <div className="divide-y divide-white/[0.06]">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={`row-${index}`}
              className="grid grid-cols-[1.4fr_1fr_0.7fr_0.7fr_0.9fr_0.9fr] gap-4 px-6 py-4"
            >
              <div className="skeleton h-6 w-3/4 rounded" />
              <div className="skeleton h-6 w-2/3 rounded" />
              <div className="skeleton h-6 w-20 rounded" />
              <div className="skeleton h-6 w-20 rounded" />
              <div className="skeleton h-6 w-24 rounded" />
              <div className="flex justify-end">
                <div className="skeleton h-6 w-24 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
