"use client";

import { useMemo } from "react";
import { useCollection } from "@/context/CollectionContext";
import { TOTAL_STICKERS } from "@/lib/stickers";

function ProgressRing({ pct, size = 120, stroke = 12 }: { pct: number; size?: number; stroke?: number }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct / 100);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        className="text-ink-100"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="text-pitch-500 transition-all"
      />
    </svg>
  );
}

export function DashboardStats() {
  const { state } = useCollection();

  const stats = useMemo(() => {
    const haveCount = state.have.size;
    const missingCount = TOTAL_STICKERS - haveCount;
    const swapUnique = state.swap.size;
    let swapDupes = 0;
    for (const count of state.swap.values()) swapDupes += count;
    const pct = TOTAL_STICKERS === 0 ? 0 : (haveCount / TOTAL_STICKERS) * 100;
    return { haveCount, missingCount, swapUnique, swapDupes, pct };
  }, [state]);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
      <div className="relative col-span-1 flex items-center gap-4 rounded-2xl border border-ink-100 bg-white p-5 shadow-soft sm:col-span-2">
        <div className="relative">
          <ProgressRing pct={stats.pct} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tabular-nums text-ink-900">
              {stats.pct.toFixed(1)}%
            </span>
            <span className="text-xs uppercase tracking-wider text-ink-500">complete</span>
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-ink-500">Collected</p>
          <p className="text-3xl font-bold tabular-nums text-ink-900">
            {stats.haveCount}
            <span className="text-base font-normal text-ink-400"> / {TOTAL_STICKERS}</span>
          </p>
          <p className="mt-1 text-sm text-ink-600">{stats.missingCount} missing</p>
        </div>
      </div>

      <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-soft">
        <p className="text-xs uppercase tracking-wider text-ink-500">For swap</p>
        <p className="mt-1 text-3xl font-bold tabular-nums text-gold-600">{stats.swapDupes}</p>
        <p className="text-sm text-ink-600">
          {stats.swapUnique} unique sticker{stats.swapUnique === 1 ? "" : "s"}
        </p>
      </div>

      <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-soft">
        <p className="text-xs uppercase tracking-wider text-ink-500">Missing</p>
        <p className="mt-1 text-3xl font-bold tabular-nums text-ink-900">{stats.missingCount}</p>
        <p className="text-sm text-ink-600">to complete the album</p>
      </div>
    </div>
  );
}
