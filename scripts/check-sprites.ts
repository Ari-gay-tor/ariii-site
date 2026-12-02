/* Verifies every sprite is a rectangle and only uses palette characters. */
import { PALETTE, SPRITES } from "../src/lib/sprites.ts";

let failed = false;
for (const [name, rows] of Object.entries(SPRITES)) {
  const width = rows[0].length;
  rows.forEach((row, y) => {
    if (row.length !== width) {
      console.error(`${name} row ${y}: length ${row.length}, expected ${width}`);
      failed = true;
    }
    for (const ch of row) {
      if (ch !== "." && !(ch in PALETTE)) {
        console.error(`${name} row ${y}: unknown palette char "${ch}"`);
        failed = true;
      }
    }
  });
}

if (failed) process.exit(1);
console.log(`ok: ${Object.keys(SPRITES).length} sprites`);
