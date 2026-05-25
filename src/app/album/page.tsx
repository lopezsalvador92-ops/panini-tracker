import { NavBar } from "@/components/NavBar";
import { QuickActions } from "@/components/QuickActions";
import { StickerGrid } from "@/components/StickerGrid";
import { GROUPS, getStickersByGroup } from "@/lib/stickers";

export default function AlbumPage() {
  return (
    <>
      <NavBar />
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-eyebrow uppercase text-pitch-700">Full album</p>
            <h1 className="text-display-md font-display text-ink-900">All 980 stickers</h1>
            <p className="mt-1 max-w-xl text-sm text-ink-600">
              Tap a tile to mark it as collected. Tap again to unmark. Long-press (or use the + button)
              to add a duplicate for swap.
            </p>
          </div>
          <QuickActions />
        </section>

        <div className="space-y-10">
          {GROUPS.map((group, i) => {
            const prev = GROUPS[i - 1];
            const showHeader = group.groupName && group.groupName !== prev?.groupName;
            return (
              <div key={group.slug} className="space-y-10">
                {showHeader && (
                  <h2 className="border-b border-ink-100 pb-1 text-eyebrow uppercase tracking-wider text-pitch-700">
                    Group {group.groupName}
                  </h2>
                )}
                <StickerGrid group={group} stickers={getStickersByGroup(group.slug)} />
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
