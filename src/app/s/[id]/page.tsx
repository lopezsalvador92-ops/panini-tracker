import Link from "next/link";
import { ShareView } from "@/components/ShareView";
import { getSnapshot } from "@/lib/blob-storage";
import { decodeSnapshot } from "@/lib/encoding";
import { isValidShortId } from "@/lib/short-id";

type Params = { params: Promise<{ id: string }> };
type SearchParams = Promise<{ v?: string }>;

export const dynamic = "force-dynamic";

export default async function ShortSharePage({
  params,
  searchParams,
}: {
  params: Params["params"];
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const { v } = await searchParams;

  const stored = isValidShortId(id) ? await getSnapshot(id) : null;
  const snapshot = stored ? decodeSnapshot(stored.d) : null;
  const defaultMode: "missing" | "swap" | "both" =
    v === "missing" || v === "swap" ? v : "both";

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-6">
        <p className="text-eyebrow uppercase text-pitch-700">Live shared album</p>
        <h1 className="mt-1 text-display-md font-display text-ink-900">
          Panini World Cup 2026 album
        </h1>
        {snapshot && (
          <p className="mt-1 text-sm text-ink-500">
            Last updated{" "}
            {new Date(snapshot.createdAt).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        )}
      </header>

      {snapshot ? (
        <ShareView snapshot={snapshot} defaultMode={defaultMode} />
      ) : (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-8 text-center">
          <p className="text-sm text-ink-600">
            This link is missing, expired, or invalid. Ask the collector for a fresh link.
          </p>
        </div>
      )}

      <footer className="mt-10 text-center text-xs text-ink-400">
        <Link href="/" className="underline hover:text-ink-600">
          Build your own
        </Link>
      </footer>
    </main>
  );
}
