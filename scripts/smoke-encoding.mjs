// Sanity check the share-url encoding round-trip.
// Run: node scripts/smoke-encoding.mjs
import LZString from "lz-string";

const TOTAL = 980;
const BITMAP_BYTES = Math.ceil(TOTAL / 8);

function pack(ids) {
  const bytes = new Uint8Array(BITMAP_BYTES);
  for (const id of ids) {
    const i = id - 1;
    bytes[i >> 3] |= 1 << (i & 7);
  }
  return bytes;
}

function unpack(bytes) {
  const out = [];
  const limit = Math.min(bytes.length * 8, TOTAL);
  for (let i = 0; i < limit; i++) if (bytes[i >> 3] & (1 << (i & 7))) out.push(i + 1);
  return out;
}

function b64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return s;
}

function fromB64(s) {
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i) & 0xff;
  return bytes;
}

// Build a realistic state: ~400 collected, ~80 unique swaps, a handful with count 2-3.
const have = new Set();
for (let i = 1; i <= 400; i++) have.add(i * 2); // every other sticker
const swap = new Map();
for (let i = 1; i <= 80; i++) swap.set(i * 10, 1);
swap.set(50, 3);
swap.set(120, 2);

const haveBytes = pack(have);
const swapBytes = pack(swap.keys());
const counts = [];
for (const [id, c] of swap.entries()) if (c > 1) counts.push([id, c]);

const payload = { v: 1, h: b64(haveBytes), s: b64(swapBytes), c: counts, t: Date.now() };
const encoded = LZString.compressToEncodedURIComponent(JSON.stringify(payload));

console.log("URL payload length:", encoded.length, "chars");

const raw = LZString.decompressFromEncodedURIComponent(encoded);
const parsed = JSON.parse(raw);
const haveBack = new Set(unpack(fromB64(parsed.h)));
const swapBack = new Map();
for (const id of unpack(fromB64(parsed.s))) swapBack.set(id, 1);
for (const [id, c] of parsed.c ?? []) swapBack.set(id, c);

const ok =
  haveBack.size === have.size &&
  swapBack.size === swap.size &&
  swapBack.get(50) === 3 &&
  swapBack.get(120) === 2 &&
  swapBack.get(10) === 1;

console.log("Round-trip:", ok ? "OK ✓" : "FAILED ✗");
if (!ok) {
  console.log("have sizes:", have.size, haveBack.size);
  console.log("swap sizes:", swap.size, swapBack.size);
  console.log("50:", swapBack.get(50), "120:", swapBack.get(120), "10:", swapBack.get(10));
}
