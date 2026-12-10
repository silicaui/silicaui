/**
 * Behavioral probe: Enter in a MultiSelect never submits its form.
 *
 * Base UI's Combobox lets Enter through when no item is highlighted, so a
 * single-value combobox can submit. In a MultiSelect inside a `<form>`, typing
 * a few letters and pressing Enter submitted the whole form half-filled.
 * MultiSelect now cancels Enter's default in its input, which is what blocks a
 * browser's implicit submission. jsdom does not perform implicit submission, so
 * this asserts the cancelled default directly.
 *
 * Three cases:
 *   1. Typed text, nothing highlighted: Enter's default is cancelled.
 *   2. An item highlighted with ArrowDown: Enter still adds it as a chip, and
 *      the default is cancelled.
 *   3. List closed, nothing typed: Enter's default is cancelled.
 *
 *   pnpm --filter @wizeworks/silicaui-react build && node verify-multi-select-enter.mjs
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

const React = (await import("react")).default;
const { act } = await import("react");
const { createRoot } = await import("react-dom/client");
const { MultiSelect } = await import("./dist/index.js");

const h = React.createElement;
let failures = 0;
function check(name, cond, detail) {
  console.log(`  ${cond ? "✓" : "✗"} ${name}${cond || !detail ? "" : `\n      ${detail}`}`);
  if (!cond) failures++;
}

const settle = () => act(async () => new Promise((r) => setTimeout(r, 30)));

async function mount() {
  document.body.innerHTML = "";
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  let picked = [];
  await act(async () =>
    root.render(
      h("form", { onSubmit: (e) => e.preventDefault() },
        h(MultiSelect, {
          items: ["React", "Vue", "Svelte"],
          "aria-label": "Frameworks",
          onValueChange: (v) => { picked = v; },
        })),
    ),
  );
  const input = container.querySelector("input");
  return { root, input, picked: () => picked };
}

async function type(input, text) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  // Open it the way a person does, from its arrow, then type.
  const trigger = document.querySelector('button[aria-label="Open"]');
  await act(async () => {
    for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"]) {
      trigger.dispatchEvent(new window.MouseEvent(type, { bubbles: true, button: 0 }));
    }
  });
  await act(async () => {
    input.focus();
    setter.call(input, text);
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  await settle();
}

/** Press a key on the input; return whether its default was cancelled. */
async function press(input, key) {
  const ev = new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  await act(async () => { input.dispatchEvent(ev); });
  await settle();
  return ev.defaultPrevented;
}

console.log("MultiSelect Enter");

{
  const { root, input } = await mount();
  await type(input, "Re");
  check("list is open after typing", document.querySelectorAll('[role="option"]').length > 0);
  const prevented = await press(input, "Enter");
  check("Enter with nothing highlighted does not submit the form", prevented);
  await act(async () => root.unmount());
}

{
  const { root, input, picked } = await mount();
  await type(input, "Vu");
  await press(input, "ArrowDown");
  const prevented = await press(input, "Enter");
  check("Enter on a highlighted item does not submit the form", prevented);
  check("Enter on a highlighted item still adds it", JSON.stringify(picked()) === '["Vue"]', `picked: ${JSON.stringify(picked())}`);
  await act(async () => root.unmount());
}

{
  const { root, input } = await mount();
  await act(async () => input.focus());
  const prevented = await press(input, "Enter");
  check("Enter in an empty, closed MultiSelect does not submit the form", prevented);
  await act(async () => root.unmount());
}

if (failures > 0) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll checks passed.");
