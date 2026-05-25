import groupsData from "@/data/groups.json";
import stickersData from "@/data/stickers.json";
import type { Group, Sticker } from "@/types/collection";

export const GROUPS: Group[] = groupsData as Group[];
export const STICKERS: Sticker[] = stickersData as Sticker[];
export const TOTAL_STICKERS = STICKERS.length;

const groupBySlug = new Map(GROUPS.map((g) => [g.slug, g]));
const stickerById = new Map(STICKERS.map((s) => [s.id, s]));

export function getGroup(slug: string): Group | undefined {
  return groupBySlug.get(slug);
}

export function getSticker(id: number): Sticker | undefined {
  return stickerById.get(id);
}

const stickersByGroup = new Map<string, Sticker[]>();
for (const sticker of STICKERS) {
  const list = stickersByGroup.get(sticker.group) ?? [];
  list.push(sticker);
  stickersByGroup.set(sticker.group, list);
}

export function getStickersByGroup(slug: string): Sticker[] {
  return stickersByGroup.get(slug) ?? [];
}

export type GroupedIds = Array<{ group: Group; ids: number[] }>;

export function groupIds(ids: Iterable<number>): GroupedIds {
  const map = new Map<string, number[]>();
  for (const id of ids) {
    const sticker = stickerById.get(id);
    if (!sticker) continue;
    const list = map.get(sticker.group) ?? [];
    list.push(id);
    map.set(sticker.group, list);
  }
  const result: GroupedIds = [];
  for (const group of GROUPS) {
    const idsForGroup = map.get(group.slug);
    if (!idsForGroup || idsForGroup.length === 0) continue;
    idsForGroup.sort((a, b) => a - b);
    result.push({ group, ids: idsForGroup });
  }
  return result;
}
