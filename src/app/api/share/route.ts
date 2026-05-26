import { NextResponse } from "next/server";
import { saveSnapshot } from "@/lib/blob-storage";
import { randomShortId } from "@/lib/short-id";

const MAX_PAYLOAD_BYTES = 8 * 1024;
const MAX_RETRIES = 4;

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { d?: unknown } | null;
  if (!body || typeof body.d !== "string" || body.d.length === 0) {
    return NextResponse.json({ error: "Missing payload" }, { status: 400 });
  }
  if (body.d.length > MAX_PAYLOAD_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  let lastError: unknown = null;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const id = randomShortId();
    try {
      await saveSnapshot(id, body.d);
      const origin = req.headers.get("origin") || new URL(req.url).origin;
      return NextResponse.json({ id, url: `${origin}/s/${id}` });
    } catch (err: unknown) {
      lastError = err;
      const message = err instanceof Error ? err.message : "";
      // BlobAccessError when overwrite forbidden — retry with a new id
      if (!/exists|conflict|overwrite/i.test(message)) break;
    }
  }

  console.error("share/save failed", lastError);
  const message = lastError instanceof Error ? lastError.message : "Storage error";
  const isConfig = /token|BLOB_READ_WRITE_TOKEN|store/i.test(message);
  return NextResponse.json(
    { error: isConfig ? "Blob storage not configured" : "Storage error" },
    { status: isConfig ? 503 : 500 },
  );
}
