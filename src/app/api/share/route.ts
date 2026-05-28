import { NextResponse } from "next/server";
import { saveSnapshot } from "@/lib/blob-storage";
import { isValidShortId, randomShortId } from "@/lib/short-id";

const MAX_PAYLOAD_BYTES = 8 * 1024;
const MAX_RETRIES = 4;

export const runtime = "nodejs";

function originFromReq(req: Request): string {
  return req.headers.get("origin") || new URL(req.url).origin;
}

function storageError(err: unknown): NextResponse {
  console.error("share/save failed", err);
  const message = err instanceof Error ? err.message : "Storage error";
  const isConfig = /token|BLOB_READ_WRITE_TOKEN|store/i.test(message);
  return NextResponse.json(
    { error: isConfig ? "Blob storage not configured" : "Storage error" },
    { status: isConfig ? 503 : 500 },
  );
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    d?: unknown;
    id?: unknown;
  } | null;
  if (!body || typeof body.d !== "string" || body.d.length === 0) {
    return NextResponse.json({ error: "Missing payload" }, { status: 400 });
  }
  if (body.d.length > MAX_PAYLOAD_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  if (typeof body.id === "string" && isValidShortId(body.id)) {
    try {
      await saveSnapshot(body.id, body.d, { allowOverwrite: true });
      return NextResponse.json({ id: body.id, url: `${originFromReq(req)}/s/${body.id}` });
    } catch (err) {
      return storageError(err);
    }
  }

  let lastError: unknown = null;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const id = randomShortId();
    try {
      await saveSnapshot(id, body.d);
      return NextResponse.json({ id, url: `${originFromReq(req)}/s/${id}` });
    } catch (err: unknown) {
      lastError = err;
      const message = err instanceof Error ? err.message : "";
      if (!/exists|conflict|overwrite/i.test(message)) break;
    }
  }

  return storageError(lastError);
}
