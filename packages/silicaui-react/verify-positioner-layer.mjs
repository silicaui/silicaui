/**
 * Probe: every floating popup's Positioner carries its family's
 * `*-positioner` class, so the plugin can lift it onto the popover layer.
 *
 * Base UI wraps each popup in a Positioner that is placed with a transform, and
 * a transform makes a stacking context. The popup's own `z-index: 70` then only
 * ranks it inside that wrapper; the wrapper itself sits at 0, under a Dialog at
 * 51. A Select or MultiSelect opened inside a Dialog drew its list behind the
 * Dialog. The plugin now gives `.select-positioner`, `.dropdown-positioner`,
 * `.popover-positioner`, `.tooltip-positioner`, `.preview-card-positioner`,
 * `.calendar-positioner` and `.navigation-menu-positioner` a z-index
 * (packages/silicaui/scripts/verify-layering.mjs checks that half); this checks
 * the React half puts the class on the element.
 *
 * Two parts:
 *   1. Source: every `<Base*.Positioner` in src/ names a `*-positioner` class.
 *   2. Rendered: a MultiSelect opened inside a Dialog, and an open Popover,
 *      put their popup inside an element carrying that class.
 *
 *   pnpm --filter @wizeworks/silicaui-react build && node verify-positioner-layer.mjs
 */
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { JSDOM } from "jsdom";

let failures = 0;
function check(name, cond, detail) {
  console.log(`  ${cond ? "✓" : "✗"} ${name}${cond || !detail ? "" : `\n      ${detail}`}`);
  if (!cond) failures++;
}

console.log("Positioner layer: source");
const SRC = fileURLToPath(new URL("./src", import.meta.url));
let seen = 0;
for (const file of readdirSync(SRC).filter((f) => f.endsWith(".tsx"))) {
  const src = readFileSync(join(SRC, file), "utf8");
  // Each opening tag, up to the `>` that closes it.
  for (const m of src.matchAll(/<Base\w*\.Positioner\b([^>]*)>/g)) {
    seen++;
    const named = /className=\{cx\(sc\("[a-z-]+-positioner"\)\)\}/.test(m[1]);
    check(`${file}: Positioner carries a *-positioner class`, named, m[0].replace(/\s+/g, " "));
  }
}
check(`found the floating components (${seen} Positioners)`, seen >= 12);

const dom = new JSDOM("<!doctype html><body></body>", {
  pretendToBeVisual: true,
  url: "http://localhost/",
});
for (const key of Object.getOwnPropertyNames(dom.window)) {
  if (key.startsWith("_") || key in globalThis) continue;
  globalThis[key] = dom.window[key];
}
globalThis.window = dom.window;
globalThis.document = dom.window.document;
Object.defineProperty(globalThis, "navigator", {
  configurable: true,
  value: dom.window.navigator,
});
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const React = (await import("react")).default;
const { act } = await import("react");
const { createRoot } = await import("react-dom/client");
const { MultiSelect, Dialog, DialogContent, Popover, PopoverTrigger, PopoverContent } = await import(
  "./dist/index.js"
);
const h = React.createElement;

async function mount(tree) {
  document.body.innerHTML = "";
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => root.render(tree));
  await act(async () => new Promise((r) => setTimeout(r, 30)));
  return root;
}

function click(el) {
  for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"]) {
    el.dispatchEvent(new window.MouseEvent(type, { bubbles: true, button: 0 }));
  }
}

console.log("\nPositioner layer: rendered");

{
  const root = await mount(
    h(Dialog, { defaultOpen: true },
      h(DialogContent, null,
        h(MultiSelect, { items: ["React", "Vue", "Svelte"], "aria-label": "Frameworks" }))),
  );
  const trigger = document.querySelector('button[aria-label="Open"]');
  check("the MultiSelect renders inside the open Dialog", Boolean(trigger));
  if (trigger) {
    await act(async () => click(trigger));
    await act(async () => new Promise((r) => setTimeout(r, 30)));
  }
  const popup = document.querySelector(".select-popup");
  check("the MultiSelect list opened", Boolean(popup));
  check(
    "its Positioner carries .select-positioner",
    popup?.parentElement?.classList.contains("select-positioner"),
    `parent: ${popup?.parentElement?.outerHTML.slice(0, 160)}`,
  );
  await act(async () => root.unmount());
}

{
  const root = await mount(
    h(Popover, { defaultOpen: true },
      h(PopoverTrigger, null, h("button", null, "Details")),
      h(PopoverContent, null, "Body")),
  );
  const popup = document.querySelector(".popover");
  check("the Popover opened", Boolean(popup));
  check(
    "its Positioner carries .popover-positioner",
    popup?.parentElement?.classList.contains("popover-positioner"),
    `parent: ${popup?.parentElement?.outerHTML.slice(0, 160)}`,
  );
  await act(async () => root.unmount());
}

if (failures > 0) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll checks passed.");
