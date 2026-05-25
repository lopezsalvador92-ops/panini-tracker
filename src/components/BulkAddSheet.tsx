"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCollection } from "@/context/CollectionContext";
import { TOTAL_STICKERS } from "@/lib/stickers";

function parseInput(raw: string): { ids: number[]; invalid: string[] } {
  const ids: number[] = [];
  const invalid: string[] = [];
  const tokens = raw.split(/[\s,;]+/).map((t) => t.trim()).filter(Boolean);
  for (const token of tokens) {
    const n = Number(token);
    if (!Number.isInteger(n) || n < 1 || n > TOTAL_STICKERS) invalid.push(token);
    else ids.push(n);
  }
  return { ids, invalid };
}

export function BulkAddSheet({ trigger }: { trigger?: React.ReactNode }) {
  const { bulkAdd } = useCollection();
  const [open, setOpen] = useState(false);
  const [raw, setRaw] = useState("");

  const { ids, invalid } = useMemo(() => parseInput(raw), [raw]);

  const onConfirm = () => {
    if (ids.length === 0) {
      toast.error("Nothing to add — paste sticker numbers");
      return;
    }
    bulkAdd(ids);
    toast.success(`Added ${ids.length} sticker${ids.length === 1 ? "" : "s"}`);
    setRaw("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? <Button variant="primary">Bulk add</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a pack</DialogTitle>
          <DialogDescription>
            Paste the sticker numbers from a freshly opened pack — separate by spaces, commas, or
            new lines. Repeats automatically go to your swap pile.
          </DialogDescription>
        </DialogHeader>

        <textarea
          autoFocus
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder="e.g.  5  12  88  142  142  142"
          rows={5}
          className="w-full rounded-xl border border-ink-200 bg-white p-3 font-mono text-sm text-ink-900 focus-visible:border-pitch-500 focus-visible:outline-none"
        />

        <div className="mt-3 flex items-center justify-between text-xs text-ink-500">
          <span>
            {ids.length} valid
            {invalid.length > 0 && (
              <span className="ml-2 text-red-600">{invalid.length} invalid</span>
            )}
          </span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={onConfirm} disabled={ids.length === 0}>
              Add to album
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
