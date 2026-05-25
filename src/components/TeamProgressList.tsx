"use client";

import { useMemo, useState } from "react";
import { TeamProgress } from "@/components/TeamProgress";
import { Button } from "@/components/ui/button";
import { useCollection } from "@/context/CollectionContext";
import { GROUPS, getStickersByGroup } from "@/lib/stickers";

type SortMode = "group" | "alpha" | "completion-desc" | "completion-asc";

export function TeamProgressList() {
  const { state } = useCollection();
  const [sort, setSort] = useState<SortMode>("group");

  const rows = useMemo(() => {
    const items = GROUPS.filter((g) => g.slug !== "intro").map((group, index) => {
      const stickers = getStickersByGroup(group.slug);
      let haveCount = 0;
      let swapCount = 0;
      for (const s of stickers) {
        if (state.have.has(s.id)) haveCount++;
        if (state.swap.has(s.id)) swapCount++;
      }
      const pct = group.size === 0 ? 0 : haveCount / group.size;
      return { group, haveCount, swapCount, pct, index };
    });
    if (sort === "group") items.sort((a, b) => a.index - b.index);
    if (sort === "alpha") items.sort((a, b) => a.group.label.localeCompare(b.group.label));
    if (sort === "completion-desc") items.sort((a, b) => b.pct - a.pct || a.group.label.localeCompare(b.group.label));
    if (sort === "completion-asc") items.sort((a, b) => a.pct - b.pct || a.group.label.localeCompare(b.group.label));
    return items;
  }, [sort, state]);

  const closest = useMemo(
    () =>
      rows
        .filter((r) => r.haveCount < r.group.size && r.group.size - r.haveCount <= 2)
        .sort((a, b) => a.group.size - a.haveCount - (b.group.size - b.haveCount)),
    [rows],
  );

  return (
    <div className="space-y-6">
      {closest.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-500">
            Closest to completing
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {closest.map((row) => (
              <TeamProgress
                key={row.group.slug}
                group={row.group}
                haveCount={row.haveCount}
                swapCount={row.swapCount}
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-500">All teams</h2>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={sort === "group" ? "secondary" : "ghost"}
              onClick={() => setSort("group")}
            >
              By group
            </Button>
            <Button
              size="sm"
              variant={sort === "alpha" ? "secondary" : "ghost"}
              onClick={() => setSort("alpha")}
            >
              A–Z
            </Button>
            <Button
              size="sm"
              variant={sort === "completion-desc" ? "secondary" : "ghost"}
              onClick={() => setSort("completion-desc")}
            >
              Most complete
            </Button>
            <Button
              size="sm"
              variant={sort === "completion-asc" ? "secondary" : "ghost"}
              onClick={() => setSort("completion-asc")}
            >
              Least complete
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <TeamProgress
              key={row.group.slug}
              group={row.group}
              haveCount={row.haveCount}
              swapCount={row.swapCount}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
