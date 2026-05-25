import Link from "next/link";
import { ShareView } from "@/components/ShareView";
import { parseShareParams } from "@/lib/share";

type SearchParams = Promise<{ d?: string; v?: string }>;

export default async function SharePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const { snapshot, mode } = parseShareParams(params);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-6">
        <p className="text-eyebrow uppercase text-pitch-700">Shared snapshot</p>
        <h1 className="mt-1 text-display-md font-display text-ink-900">
          Panini World Cup 2026 album
        </h1>
        {snapshot && (
          <p className="mt-1 text-sm text-ink-500">
            Snapshot from {new Date(snapshot.createdAt).toLocaleDateString()}
          </p>
        )}
      </header>

      {snapshot ? (
        <ShareView snapshot={snapshot} defaultMode={mode} />
      ) : (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-8 text-center">
          <p className="text-sm text-ink-600">
            This link is missing or invalid. Ask the collector for a fresh link.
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
