"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCollection } from "@/context/CollectionContext";
import { GROUPS, TOTAL_STICKERS, getStickersByGroup } from "@/lib/stickers";
import { formatCombinedText, formatMissingText, formatSwapText } from "@/lib/text-export";
import type { SharedSnapshot } from "@/types/collection";

type Props = {
  snapshot: SharedSnapshot;
  defaultMode: "missing" | "swap" | "both";
};

async function copy(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  } catch {
    toast.error("Couldn't access clipboard");
  }
}

type Row = {
  slug: string;
  label: string;
  flag: string;
  code: string;
  color: string;
  items: Array<{ position: number; count?: number }>;
};

function buildRows(getItems: (slug: string) => Array<{ position: number; count?: number }>): Row[] {
  const rows: Row[] = [];
  for (const group of GROUPS) {
    const items = getItems(group.slug);
    if (items.length === 0) continue;
    items.sort((a, b) => a.position - b.position);
    rows.push({
      slug: group.slug,
      label: group.label,
      flag: group.flag,
      code: group.code,
      color: group.color,
      items,
    });
  }
  return rows;
}

function RowList({ rows, emptyText }: { rows: Row[]; emptyText: string }) {
  if (rows.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-ink-200 bg-white p-8 text-center text-sm text-ink-500">
        {emptyText}
      </p>
    );
  }
  return (
    <ul className="space-y-2">
      {rows.map((row) => (
        <li
          key={row.slug}
          className="flex items-start gap-3 rounded-xl border border-ink-100 bg-white p-3 shadow-soft"
        >
          <span
            className="mt-1 h-3 w-3 flex-shrink-0 rounded-full"
            style={{ backgroundColor: row.color }}
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink-900">
              <span aria-hidden>{row.flag}</span> {row.label}{" "}
              <span className="text-xs font-normal text-ink-400">{row.code}</span>
            </p>
            <p className="mt-0.5 font-mono text-sm text-ink-700">
              {row.items
                .map((item) =>
                  item.count && item.count > 1 ? `${item.position}×${item.count}` : `${item.position}`,
                )
                .join(", ")}
            </p>
          </div>
          <span className="text-xs tabular-nums text-ink-400">{row.items.length}</span>
        </li>
      ))}
    </ul>
  );
}

export function ShareView({ snapshot, defaultMode }: Props) {
  const { state, importState } = useCollection();
  const [tab, setTab] = useState<"missing" | "swap">(defaultMode === "swap" ? "swap" : "missing");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [restored, setRestored] = useState(false);

  const hasExistingAlbum = state.have.size > 0 || state.swap.size > 0;

  const applyRestore = () => {
    importState({ have: snapshot.have, swap: snapshot.swap, updatedAt: snapshot.createdAt });
    setConfirmOpen(false);
    setRestored(true);
    toast.success("Album restored to this device");
  };

  const onRestore = () => {
    if (hasExistingAlbum) setConfirmOpen(true);
    else applyRestore();
  };

  const missingRows = useMemo(
    () =>
      buildRows((slug) =>
        getStickersByGroup(slug)
          .filter((s) => !snapshot.have.has(s.id))
          .map((s) => ({ position: s.position })),
      ),
    [snapshot],
  );

  const swapRows = useMemo(
    () =>
      buildRows((slug) =>
        getStickersByGroup(slug)
          .filter((s) => snapshot.swap.has(s.id))
          .map((s) => ({ position: s.position, count: snapshot.swap.get(s.id) })),
      ),
    [snapshot],
  );

  const missingCount = TOTAL_STICKERS - snapshot.have.size;
  let swapDupes = 0;
  for (const count of snapshot.swap.values()) swapDupes += count;

  const onCopyText = (kind: "missing" | "swap" | "both") => () => {
    const text =
      kind === "missing"
        ? formatMissingText(snapshot.have)
        : kind === "swap"
          ? formatSwapText(snapshot.swap)
          : formatCombinedText({ have: snapshot.have, swap: snapshot.swap });
    void copy(text, kind === "both" ? "Combined list" : kind === "missing" ? "Missing list" : "Swap list");
  };

  const onCopyLink = () => {
    if (typeof window === "undefined") return;
    void copy(window.location.href, "Share link");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={tab} onValueChange={(v) => setTab(v as "missing" | "swap")}>
          <TabsList>
            <TabsTrigger value="missing">Missing · {missingCount}</TabsTrigger>
            <TabsTrigger value="swap">Swap · {swapDupes}</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-wrap gap-2">
          {restored ? (
            <Button asChild size="sm" variant="primary">
              <Link href="/">Go to my album</Link>
            </Button>
          ) : (
            <Button size="sm" variant="primary" onClick={onRestore}>
              Restore into my album
            </Button>
          )}
          <Button size="sm" variant="secondary" onClick={onCopyText(tab)}>
            Copy {tab} as text
          </Button>
          <Button size="sm" variant="outline" onClick={onCopyLink}>
            Copy link
          </Button>
        </div>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Replace your current album?</DialogTitle>
            <DialogDescription>
              You already have stickers saved on this device. Restoring this snapshot will
              overwrite your current album ({state.have.size} owned) with the shared one
              ({snapshot.have.size} owned). This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="primary" onClick={applyRestore}>
              Replace my album
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "missing" | "swap")}>
        <TabsContent value="missing">
          <RowList rows={missingRows} emptyText="Album complete! Nothing missing." />
        </TabsContent>
        <TabsContent value="swap">
          <RowList rows={swapRows} emptyText="No duplicates available for swap right now." />
        </TabsContent>
      </Tabs>
    </div>
  );
}
