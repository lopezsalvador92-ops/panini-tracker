"use client";

import { StickerTile } from "@/components/StickerTile";
import type { Group, Sticker } from "@/types/collection";

type Props = {
  group: Group;
  stickers: Sticker[];
};

export function StickerGrid({ group, stickers }: Props) {
  return (
    <section className="space-y-3">
      <header className="flex items-center gap-3">
        <span className="h-4 w-4 rounded-sm" style={{ backgroundColor: group.color }} aria-hidden />
        <span className="text-lg leading-none" aria-hidden>{group.flag}</span>
        <h2 className="text-base font-semibold text-ink-900">{group.label}</h2>
        <span className="text-xs uppercase tracking-wider text-ink-400">{group.code}</span>
      </header>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
        {stickers.map((sticker) => (
          <StickerTile key={sticker.id} sticker={sticker} color={group.color} />
        ))}
      </div>
    </section>
  );
}
