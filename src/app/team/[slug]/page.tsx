import Link from "next/link";
import { notFound } from "next/navigation";
import { NavBar } from "@/components/NavBar";
import { QuickActions } from "@/components/QuickActions";
import { StickerGrid } from "@/components/StickerGrid";
import { GROUPS, getGroup, getStickersByGroup } from "@/lib/stickers";

export function generateStaticParams() {
  return GROUPS.map((g) => ({ slug: g.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export default async function TeamPage({ params }: Params) {
  const { slug } = await params;
  const group = getGroup(slug);
  if (!group) notFound();
  const stickers = getStickersByGroup(slug);

  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-4xl space-y-8 px-4 py-8">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-eyebrow uppercase text-pitch-700">
              {group.groupName ? `Group ${group.groupName} · ` : ""}
              {group.confederation}
            </p>
            <h1 className="flex items-center gap-3 text-display-md font-display text-ink-900">
              <span className="h-5 w-5 rounded-sm" style={{ backgroundColor: group.color }} aria-hidden />
              <span aria-hidden>{group.flag}</span>
              {group.label}
            </h1>
            <p className="mt-1 text-sm text-ink-600">
              {group.size} stickers ·{" "}
              <Link href="/album" className="text-pitch-700 underline">
                back to album
              </Link>
            </p>
          </div>
          <QuickActions />
        </section>

        <StickerGrid group={group} stickers={stickers} />
      </main>
    </>
  );
}
