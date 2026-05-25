import { decodeSnapshot, encodeSnapshot } from "@/lib/encoding";
import type { CollectionState, SharedSnapshot } from "@/types/collection";

export type ShareMode = "missing" | "swap" | "both";

export function buildShareUrl(
  origin: string,
  state: Pick<CollectionState, "have" | "swap">,
  mode: ShareMode = "both",
): string {
  const encoded = encodeSnapshot({ have: state.have, swap: state.swap });
  const params = new URLSearchParams({ d: encoded });
  if (mode !== "both") params.set("v", mode);
  return `${origin}/share?${params.toString()}`;
}

export function parseShareParams(searchParams: {
  d?: string | string[];
  v?: string | string[];
}): { snapshot: SharedSnapshot | null; mode: ShareMode } {
  const d = Array.isArray(searchParams.d) ? searchParams.d[0] : searchParams.d;
  const v = Array.isArray(searchParams.v) ? searchParams.v[0] : searchParams.v;
  const mode: ShareMode = v === "missing" || v === "swap" ? v : "both";
  const snapshot = d ? decodeSnapshot(d) : null;
  return { snapshot, mode };
}
