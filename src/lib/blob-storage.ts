import { list, put } from "@vercel/blob";

const PATH_PREFIX = "shares/";
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

type StoredSnapshot = { d: string; t: number };

function pathFor(id: string): string {
  return `${PATH_PREFIX}${id}.json`;
}

export async function saveSnapshot(id: string, encoded: string): Promise<void> {
  const payload: StoredSnapshot = { d: encoded, t: Date.now() };
  await put(pathFor(id), JSON.stringify(payload), {
    access: "public",
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: ONE_YEAR_SECONDS,
    allowOverwrite: false,
  });
}

export async function getSnapshot(id: string): Promise<StoredSnapshot | null> {
  try {
    const { blobs } = await list({ prefix: pathFor(id), limit: 1 });
    if (blobs.length === 0) return null;
    const blob = blobs[0];
    if (blob.pathname !== pathFor(id)) return null;
    const res = await fetch(blob.url, { cache: "force-cache", next: { revalidate: 60 } });
    if (!res.ok) return null;
    return (await res.json()) as StoredSnapshot;
  } catch {
    return null;
  }
}
