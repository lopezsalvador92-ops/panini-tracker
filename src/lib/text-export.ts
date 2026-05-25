import { GROUPS, STICKERS, TOTAL_STICKERS } from "@/lib/stickers";
import type { Group } from "@/types/collection";

function formatGroupLines(
  groups: Group[],
  pickIds: (group: Group) => Array<{ id: number; position: number; count?: number }>,
): string[] {
  const lines: string[] = [];
  for (const group of groups) {
    const items = pickIds(group);
    if (items.length === 0) continue;
    items.sort((a, b) => a.position - b.position);
    const formatted = items
      .map((item) => (item.count && item.count > 1 ? `${item.position}×${item.count}` : `${item.position}`))
      .join(", ");
    lines.push(`${group.flag} ${group.label} (${group.code}): ${formatted}`);
  }
  return lines;
}

const stickersByGroup = new Map<string, typeof STICKERS>();
for (const sticker of STICKERS) {
  const list = stickersByGroup.get(sticker.group) ?? [];
  list.push(sticker);
  stickersByGroup.set(sticker.group, list);
}

export function formatMissingText(have: Set<number>): string {
  const missingCount = TOTAL_STICKERS - have.size;
  const header = `📒 Missing stickers (${missingCount}/${TOTAL_STICKERS})`;
  const lines = formatGroupLines(GROUPS, (group) => {
    const ids = stickersByGroup.get(group.slug) ?? [];
    return ids
      .filter((s) => !have.has(s.id))
      .map((s) => ({ id: s.id, position: s.position }));
  });
  if (lines.length === 0) return `${header}\nComplete album! 🎉`;
  return `${header}\n\n${lines.join("\n")}`;
}

export function formatSwapText(swap: Map<number, number>): string {
  const totalDupes = Array.from(swap.values()).reduce((a, b) => a + b, 0);
  const header = `🔁 Available for swap (${totalDupes} dupes, ${swap.size} unique)`;
  const lines = formatGroupLines(GROUPS, (group) => {
    const ids = stickersByGroup.get(group.slug) ?? [];
    return ids
      .filter((s) => swap.has(s.id))
      .map((s) => ({ id: s.id, position: s.position, count: swap.get(s.id) }));
  });
  if (lines.length === 0) return `${header}\nNothing to swap right now.`;
  return `${header}\n\n${lines.join("\n")}`;
}

export function formatCombinedText(args: {
  have: Set<number>;
  swap: Map<number, number>;
}): string {
  return `${formatMissingText(args.have)}\n\n———\n\n${formatSwapText(args.swap)}`;
}
