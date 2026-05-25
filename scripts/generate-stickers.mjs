// Generate src/data/stickers.json from src/data/groups.json
// Run: node scripts/generate-stickers.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const groupsPath = join(root, "src/data/groups.json");
const outPath = join(root, "src/data/stickers.json");

const groups = JSON.parse(readFileSync(groupsPath, "utf-8"));

let id = 1;
const stickers = [];

for (const group of groups) {
  for (let position = 1; position <= group.size; position++) {
    stickers.push({
      id,
      code: `${group.code} ${position}`,
      group: group.slug,
      groupLabel: group.label,
      position,
    });
    id++;
  }
}

writeFileSync(outPath, JSON.stringify(stickers, null, 2) + "\n", "utf-8");
console.log(`Wrote ${stickers.length} stickers to ${outPath}`);
