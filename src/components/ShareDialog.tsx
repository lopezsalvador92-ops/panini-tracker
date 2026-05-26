"use client";

import { useRef, useState } from "react";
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
import { encodeSnapshot } from "@/lib/encoding";
import { buildShareUrl, type ShareMode } from "@/lib/share";
import { formatCombinedText, formatMissingText, formatSwapText } from "@/lib/text-export";
import type { CollectionState } from "@/types/collection";

async function copy(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  } catch {
    toast.error("Couldn't access clipboard — copy manually");
  }
}

function origin() {
  if (typeof window === "undefined") return "";
  return window.location.origin;
}

async function requestShortUrl(encoded: string): Promise<string | null> {
  try {
    const res = await fetch("/api/share", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ d: encoded }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { url?: string };
    return data.url ?? null;
  } catch {
    return null;
  }
}

type ShortCache = { stateKey: number; promise: Promise<string | null> };

export function ShareDialog({ trigger }: { trigger?: React.ReactNode }) {
  const { state } = useCollection();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<ShareMode | null>(null);
  const cacheRef = useRef<ShortCache | null>(null);

  const getShortBase = (currentState: Pick<CollectionState, "have" | "swap"> & { updatedAt: number }) => {
    const cached = cacheRef.current;
    if (cached && cached.stateKey === currentState.updatedAt) return cached.promise;
    const encoded = encodeSnapshot({ have: currentState.have, swap: currentState.swap });
    const promise = requestShortUrl(encoded);
    cacheRef.current = { stateKey: currentState.updatedAt, promise };
    return promise;
  };

  const handleLink = (mode: ShareMode, label: string) => async () => {
    setBusy(mode);
    try {
      const shortBase = await getShortBase(state);
      if (shortBase) {
        const url = mode === "both" ? shortBase : `${shortBase}?v=${mode}`;
        await copy(url, label);
      } else {
        const fallback = buildShareUrl(origin(), state, mode);
        await copy(fallback, `${label} (long URL — short links unavailable)`);
      }
    } finally {
      setBusy(null);
    }
  };

  const handleText = (kind: "missing" | "swap" | "both") => () => {
    const text =
      kind === "missing"
        ? formatMissingText(state.have)
        : kind === "swap"
          ? formatSwapText(state.swap)
          : formatCombinedText({ have: state.have, swap: state.swap });
    const label =
      kind === "missing" ? "Missing list" : kind === "swap" ? "Swap list" : "Combined list";
    void copy(text, label);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) cacheRef.current = null;
      }}
    >
      <DialogTrigger asChild>{trigger ?? <Button variant="primary">Share</Button>}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share your album</DialogTitle>
          <DialogDescription>
            One tap to copy a short link or plain text. Recipients don&apos;t need an account.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-500">
              Short links
            </p>
            <div className="grid grid-cols-1 gap-2">
              <Button
                variant="primary"
                onClick={handleLink("missing", "Missing list link")}
                disabled={busy !== null}
              >
                {busy === "missing" ? "Creating link…" : "Copy missing list link"}
              </Button>
              <Button
                variant="gold"
                onClick={handleLink("swap", "Swap list link")}
                disabled={busy !== null}
              >
                {busy === "swap" ? "Creating link…" : "Copy swap list link"}
              </Button>
              <Button
                variant="outline"
                onClick={handleLink("both", "Combined link")}
                disabled={busy !== null}
              >
                {busy === "both" ? "Creating link…" : "Copy combined link"}
              </Button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-500">
              Plain text (WhatsApp, Telegram, SMS)
            </p>
            <div className="grid grid-cols-1 gap-2">
              <Button variant="secondary" onClick={handleText("missing")}>
                Copy missing list as text
              </Button>
              <Button variant="secondary" onClick={handleText("swap")}>
                Copy swap list as text
              </Button>
              <Button variant="secondary" onClick={handleText("both")}>
                Copy both as text
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
