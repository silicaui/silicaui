/**
 * Behavioral probe for CommandPalette's query, filter, labels and ARIA wiring.
 *
 * Three gaps an app hit:
 *   - The typed query was internal, so an app could not load results from a
 *     server or show a group only after typing. `query`/`defaultQuery`/
 *     `onQueryChange` expose it, and `filter` (a function, or `false` to show
 *     `items` as given) replaces the built-in match.
 *   - The dialog and search box had fixed English names. `label` and
 *     `inputLabel` set them.
 *   - The search box was not a combobox, so a screen reader said nothing as the
 *     arrow keys moved the highlight. It is now `role="combobox"` with
 *     `aria-controls` on the listbox and `aria-activedescendant` on the active
 *     option, and each group is a `role="group"` named by its heading.
 *
 *   pnpm --filter @wizeworks/silicaui-react build && node verify-command-palette.mjs
 */
import { JSDOM } from "jsdom";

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
// jsdom has no layout; the palette scrolls the active row into view.
window.HTMLElement.prototype.scrollIntoView = function () {};

const React = (await import("react")).default;
const { act } = await import("react");
const { createRoot } = await import("react-dom/client");
const { CommandPalette } = await import("./dist/index.js");

const h = React.createElement;
let failures = 0;
function check(name, cond, detail) {
  console.log(`  ${cond ? "✓" : "✗"} ${name}${cond || !detail ? "" : `\n      ${detail}`}`);
  if (!cond) failures++;
}
const settle = () => act(async () => new Promise((r) => setTimeout(r, 30)));

const ITEMS = [
  { id: "new", label: "New invoice", group: "Actions" },
  { id: "settings", label: "Settings", group: "Go to" },
  { id: "billing", label: "Billing", group: "Go to", keywords: ["payment"] },
];

let root;
async function mount(props) {
  if (root) await act(async () => root.unmount());
  document.body.innerHTML = "";
  const container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => root.render(h(CommandPalette, { items: ITEMS, hotkey: false, ...props })));
  await settle();
}
async function rerender(props) {
  await act(async () => root.render(h(CommandPalette, { items: ITEMS, hotkey: false, ...props })));
  await settle();
}
const input = () => document.querySelector('[role="dialog"] input');
const shown = () => [...document.querySelectorAll('[role="option"]')].map((el) => el.textContent.trim());
async function type(text) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  await act(async () => {
    setter.call(input(), text);
    input().dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  await settle();
}
async function press(key) {
  await act(async () => {
    input().dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  });
  await settle();
}

console.log("CommandPalette: accessible names");
{
  await mount({ defaultOpen: true });
  check('dialog defaults to "Command palette"', document.querySelector('[role="dialog"]')?.getAttribute("aria-label") === "Command palette");
  check('search box defaults to "Search commands"', input()?.getAttribute("aria-label") === "Search commands");
  await mount({ defaultOpen: true, label: "Paleta de comandos", inputLabel: "Buscar comandos" });
  check("label names the dialog", document.querySelector('[role="dialog"]')?.getAttribute("aria-label") === "Paleta de comandos");
  check("inputLabel names the search box", input()?.getAttribute("aria-label") === "Buscar comandos");
}

console.log("\nCommandPalette: combobox wiring");
{
  await mount({ defaultOpen: true });
  const el = input();
  const list = document.querySelector('[role="listbox"]');
  check('search box is role="combobox"', el.getAttribute("role") === "combobox");
  check("aria-expanded is true while open", el.getAttribute("aria-expanded") === "true");
  check('aria-autocomplete is "list"', el.getAttribute("aria-autocomplete") === "list");
  check("aria-controls names the listbox", Boolean(list?.id) && el.getAttribute("aria-controls") === list.id);
  const options = [...document.querySelectorAll('[role="option"]')];
  check("every option has an id", options.length === 3 && options.every((o) => o.id));
  check("aria-activedescendant is the first option", el.getAttribute("aria-activedescendant") === options[0].id);
  await press("ArrowDown");
  const active = document.querySelector('[role="option"][aria-selected="true"]');
  check("ArrowDown moves aria-activedescendant with the highlight", input().getAttribute("aria-activedescendant") === active?.id && active?.id === options[1].id);
  const groups = [...document.querySelectorAll('[role="group"]')];
  check("each named group is a role=group", groups.length === 2);
  check(
    "each group is labelled by its heading",
    groups.map((g) => document.getElementById(g.getAttribute("aria-labelledby") ?? "")?.textContent).join("|") === "Actions|Go to",
  );
  await type("zzz");
  check("no aria-activedescendant when nothing matches", !input().hasAttribute("aria-activedescendant"));
}

console.log("\nCommandPalette: query");
{
  const seen = [];
  await mount({ defaultOpen: true, onQueryChange: (q) => seen.push(q) });
  await type("bill");
  check("onQueryChange reports typed text", seen.at(-1) === "bill", JSON.stringify(seen));
  check("built-in filter still applies by default", JSON.stringify(shown()) === '["Billing"]', JSON.stringify(shown()));
  await type("payment");
  check("built-in filter still matches keywords", JSON.stringify(shown()) === '["Billing"]', JSON.stringify(shown()));

  await mount({ defaultOpen: true, query: "set", onQueryChange: () => {} });
  check("a controlled query drives the box", input().value === "set");
  check("a controlled query drives the filter", JSON.stringify(shown()) === '["Settings"]', JSON.stringify(shown()));

  await mount({ defaultOpen: true, query: "anything", filter: false });
  check("filter={false} shows items as given", shown().length === 3, JSON.stringify(shown()));

  await mount({ defaultOpen: true, filter: (item, q) => (q ? item.group === "Go to" : item.group === "Actions") });
  check("a filter function sees the empty query", JSON.stringify(shown()) === '["New invoice"]', JSON.stringify(shown()));
  await type("x");
  check("a filter function decides what shows", JSON.stringify(shown()) === '["Settings","Billing"]', JSON.stringify(shown()));

  await mount({ defaultQuery: "bill", defaultOpen: true });
  check("defaultQuery seeds the box", input().value === "bill");
}

console.log("\nCommandPalette: reset on open");
{
  const seen = [];
  let q = "set";
  const props = () => ({ query: q, onQueryChange: (next) => { seen.push(next); q = next; } });
  await mount({ open: false, ...props() });
  await rerender({ open: true, ...props() });
  check("opening resets a controlled query through onQueryChange", seen.at(-1) === "", JSON.stringify(seen));

  await mount({ open: false });
  await rerender({ open: true });
  await type("bill");
  await rerender({ open: false });
  await rerender({ open: true });
  check("reopening clears an uncontrolled query", input().value === "", `value: ${input().value}`);
}

await act(async () => root.unmount());
if (failures > 0) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll checks passed.");
