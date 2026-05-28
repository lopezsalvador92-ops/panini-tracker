"use client";

import { useState } from "react";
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

async function requestShortUrl(
  encoded: string,
  existingId: string | null,
): Promise<{ id: string; url: string } | null> {
  try {
    const res = await fetch("/api/share", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(existingId ? { d: encoded, id: existingId } : { d: encoded }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { id?: string; url?: string };
    if (!data.id || !data.url) return null;
    return { id: data.id, url: data.url };
  } catch {
    return null;
  }
}

export function ShareDialog({ trigger }: { trigger?: React.ReactNode }) {
  const { state, shareId, setShareId } = useCollection();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<ShareMode | null>(null);

  const ensureShortBase = async (): Promise<string | null> => {
    const encoded = encodeSnapshot({ have: state.have, swap: state.swap });
    const result = await requestShortUrl(encoded, shareId);
    if (!result) return null;
    if (result.id !== shareId) setShareId(result.id);
    return result.url;
  };

  const handleLink = (mode: ShareMode, label: string) => async () => {
    setBusy(mode);
    try {
      const shortBase = await ensureShortBase();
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger ?? <Button variant="primary">Share</Button>}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share your album</DialogTitle>
          <DialogDescription>
            Short links stay live — when you update your album, anyone with the link sees the
            latest version. Recipients don&apos;t need an account.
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
