import LZString from "lz-string";
import { TOTAL_STICKERS } from "@/lib/stickers";
import type { SharedSnapshot } from "@/types/collection";

const BITMAP_BYTES = Math.ceil(TOTAL_STICKERS / 8);

function packBitmap(ids: Iterable<number>): Uint8Array {
  const bytes = new Uint8Array(BITMAP_BYTES);
  for (const id of ids) {
    if (id < 1 || id > TOTAL_STICKERS) continue;
    const idx = id - 1;
    bytes[idx >> 3] |= 1 << (idx & 7);
  }
  return bytes;
}

function unpackBitmap(bytes: Uint8Array): number[] {
  const ids: number[] = [];
  const limit = Math.min(bytes.length * 8, TOTAL_STICKERS);
  for (let idx = 0; idx < limit; idx++) {
    if (bytes[idx >> 3] & (1 << (idx & 7))) ids.push(idx + 1);
  }
  return ids;
}

function bytesToBase64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return s;
}

function base64ToBytes(s: string): Uint8Array {
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i) & 0xff;
  return bytes;
}

type Payload = {
  v: 1;
  h: string;
  s: string;
  c?: Array<[number, number]>;
  t: number;
};

export function encodeSnapshot(args: {
  have: Iterable<number>;
  swap: Map<number, number>;
}): string {
  const haveBytes = packBitmap(args.have);
  const swapBytes = packBitmap(args.swap.keys());
  const counts: Array<[number, number]> = [];
  for (const [id, count] of args.swap.entries()) {
    if (count > 1) counts.push([id, count]);
  }
  const payload: Payload = {
    v: 1,
    h: bytesToBase64(haveBytes),
    s: bytesToBase64(swapBytes),
    t: Date.now(),
  };
  if (counts.length > 0) payload.c = counts;
  return LZString.compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeSnapshot(encoded: string): SharedSnapshot | null {
  try {
    const raw = LZString.decompressFromEncodedURIComponent(encoded);
    if (!raw) return null;
    const payload = JSON.parse(raw) as Payload;
    if (payload.v !== 1) return null;

    const have = new Set(unpackBitmap(base64ToBytes(payload.h)));
    const swapIds = unpackBitmap(base64ToBytes(payload.s));
    const swap = new Map<number, number>();
    for (const id of swapIds) swap.set(id, 1);
    if (payload.c) {
      for (const [id, count] of payload.c) {
        if (count > 0) swap.set(id, count);
      }
    }
    return { have, swap, createdAt: payload.t };
  } catch {
    return null;
  }
}
