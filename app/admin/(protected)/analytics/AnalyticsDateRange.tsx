"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface AnalyticsDateRangeProps {
  start: string;
  end: string;
}

function formatDateInput(value: Date) {
  return value.toISOString().slice(0, 10);
}

export default function AnalyticsDateRange({ start, end }: AnalyticsDateRangeProps) {
  const [rangeStart, setRangeStart] = useState(start);
  const [rangeEnd, setRangeEnd] = useState(end);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const last7 = useMemo(() => {
    const today = new Date();
    const startDate = new Date();
    startDate.setDate(today.getDate() - 6);
    return {
      start: formatDateInput(startDate),
      end: formatDateInput(today),
    };
  }, []);

  const applyRange = () => {
    const startDate = new Date(rangeStart);
    const endDate = new Date(rangeEnd);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return;

    const normalizedStart = startDate <= endDate ? startDate : endDate;
    const normalizedEnd = startDate <= endDate ? endDate : startDate;

    const params = new URLSearchParams(searchParams?.toString());
    params.set("start", formatDateInput(normalizedStart));
    params.set("end", formatDateInput(normalizedEnd));

    router.push(`${pathname}?${params.toString()}`);
    router.refresh();
  };

  const applyLast7 = () => {
    setRangeStart(last7.start);
    setRangeEnd(last7.end);

    const params = new URLSearchParams(searchParams?.toString());
    params.set("start", last7.start);
    params.set("end", last7.end);
    router.push(`${pathname}?${params.toString()}`);
    router.refresh();
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.02] px-3 py-2">
        <label className="text-xs uppercase tracking-[0.2em] text-white/60 font-montserrat">
          From
        </label>
        <input
          type="date"
          value={rangeStart}
          onChange={(event) => setRangeStart(event.target.value)}
          className="bg-transparent text-sm text-white/80 font-montserrat focus:outline-none"
        />
      </div>
      <div className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.02] px-3 py-2">
        <label className="text-xs uppercase tracking-[0.2em] text-white/60 font-montserrat">
          To
        </label>
        <input
          type="date"
          value={rangeEnd}
          onChange={(event) => setRangeEnd(event.target.value)}
          className="bg-transparent text-sm text-white/80 font-montserrat focus:outline-none"
        />
      </div>
      <button
        type="button"
        onClick={applyRange}
        className="rounded-md border border-white/30 px-4 py-2 text-xs uppercase tracking-[0.25em] text-white/80 transition hover:border-white/60 hover:text-white"
      >
        Apply
      </button>
      <button
        type="button"
        onClick={applyLast7}
        className="text-xs uppercase tracking-[0.25em] text-white/50 transition hover:text-white"
      >
        Last 7 days
      </button>
    </div>
  );
}
