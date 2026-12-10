/**
 * Probe: a top/bottom Drawer sizes to its content.
 *
 * `.drawer-popup[data-side="bottom"]` was a fixed `height: 16rem`, so a bottom
 * sheet could not fit what it held: a three-row action sheet left a band of
 * empty panel, and a longer form scrolled inside a quarter of the screen. A
 * sheet is now `height: auto`, capped at 85% of the visible viewport (`dvh`, so
 * a phone's browser bar does not push it off the bottom). Left/right panels keep
 * their full-height, fixed-width shape.
 *
 *   node scripts/verify-drawer-sheet.mjs
 */
import { drawer } from "../src/components/drawer.js";

let failures = 0;
const ok = (cond, msg) => {
  if (!cond) { failures++; console.error(`  ✗ ${msg}`); }
  else console.log(`  ✓ ${msg}`);
};

const popup = drawer()[".drawer-popup"];
const sheet = popup['&[data-side="top"], &[data-side="bottom"]'];
const panel = popup['&[data-side="left"], &[data-side="right"]'];

console.log("\ndrawer — a top/bottom sheet sizes to its content");
ok(sheet?.height === "auto", `top/bottom sheet height is auto (got ${sheet?.height})`);
ok(sheet?.maxHeight === "85dvh", `top/bottom sheet caps at 85dvh (got ${sheet?.maxHeight})`);
ok(sheet?.insetInline === "0", "top/bottom sheet still spans the full width");
ok(popup.overflowY === "auto", "a sheet taller than the cap scrolls");
ok(panel?.insetBlock === "0", "left/right panel still spans the full height");
ok(panel?.width === "20rem" && panel?.maxWidth === "85vw", "left/right panel keeps its 20rem width");
ok(!JSON.stringify(drawer()).includes("16rem"), "no fixed 16rem sheet height is left");

console.log(failures ? `\n${failures} check(s) FAILED\n` : `\nall checks passed\n`);
process.exit(failures ? 1 : 0);
