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
import { buildShareUrl, type ShareMode } from "@/lib/share";
import { formatCombinedText, formatMissingText, formatSwapText } from "@/lib/text-export";

async function copy(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  } catch {
    toast.error("Couldn't access clipboard — copy manually");
  }
}

function origin() {
  if (typeof window === "undefined") return "";
  return window.location.origin;
}

type Props = {
  trigger?: React.ReactNode;
};

export function ShareDialog({ trigger }: Props) {
  const { state } = useCollection();
  const [open, setOpen] = useState(false);

  const handleLink = (mode: ShareMode, label: string) => () => {
    const url = buildShareUrl(origin(), state, mode);
    void copy(url, label);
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
      <DialogTrigger asChild>
        {trigger ?? <Button variant="primary">Share</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share your album</DialogTitle>
          <DialogDescription>
            One tap to copy a link or plain text. Recipients don&apos;t need an account.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-500">
              Share links
            </p>
            <div className="grid grid-cols-1 gap-2">
              <Button variant="primary" onClick={handleLink("missing", "Missing list link")}>
                Copy missing list link
              </Button>
              <Button variant="gold" onClick={handleLink("swap", "Swap list link")}>
                Copy swap list link
              </Button>
              <Button variant="outline" onClick={handleLink("both", "Combined link")}>
                Copy combined link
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
