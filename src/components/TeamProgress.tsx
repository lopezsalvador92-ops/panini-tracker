"use client";

import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import type { Group } from "@/types/collection";

type Props = {
  group: Group;
  haveCount: number;
  swapCount: number;
};

export function TeamProgress({ group, haveCount, swapCount }: Props) {
  const pct = group.size === 0 ? 0 : Math.round((haveCount / group.size) * 100);
  return (
    <Link
      href={`/team/${group.slug}`}
      className="block rounded-xl border border-ink-100 bg-white p-4 shadow-soft transition-shadow hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pitch-500"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: group.color }} aria-hidden />
          <span className="text-base leading-none" aria-hidden>{group.flag}</span>
          <span className="text-sm font-semibold text-ink-900">{group.label}</span>
        </div>
        <span className="flex items-center gap-2 text-xs tabular-nums text-ink-500">
          {group.groupName && (
            <span className="rounded bg-ink-100 px-1.5 py-0.5 font-semibold text-ink-600">
              {group.groupName}
            </span>
          )}
          {haveCount}/{group.size}
        </span>
      </div>
      <Progress value={pct} />
      {swapCount > 0 && (
        <p className="mt-2 text-xs text-gold-700">{swapCount} for swap</p>
      )}
    </Link>
  );
}
