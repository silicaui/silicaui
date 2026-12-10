# @wizeworks/silicaui

## 0.62.0

### Patch Changes

- def2b19: Fixes found building an app on 0.61.0, plus new CommandPalette props.

  - **Floating lists no longer draw under a Dialog or Drawer.** Base UI's Positioner wraps each popup and is placed with a transform, so it is a stacking context and the popup's own `z-index` only counted inside it. Every Positioner now carries a family class on the popover layer: `select-positioner` (Select, Combobox, MultiSelect, Autocomplete), `dropdown-positioner` (DropdownMenu, ContextMenu, Menubar), `popover-positioner`, `preview-card-positioner`, `calendar-positioner` (DatePicker) at `--z-popover`, and `tooltip-positioner` at `--z-tooltip`. An app workaround that set `z-index` on the positioner can be removed.
  - **Enter in a MultiSelect no longer submits its form.** With nothing highlighted, Base UI lets Enter through so a single-value combobox can submit; MultiSelect now cancels it. Enter on a highlighted item still adds it.
  - **A top or bottom Drawer sizes to its content.** It was a fixed `16rem`; it is now `height: auto` up to `85dvh`, then scrolls. Pass a height class (`className="h-96"`) for a fixed size. Left and right drawers are unchanged.
  - **CommandPalette reports and accepts its query.** New props: `query`, `defaultQuery`, `onQueryChange(query)`, and `filter` (a function `(item, query) => boolean`, or `false` to show `items` as given, for results filtered on a server). The built-in match is still the default. The query still resets each time the palette opens, now also when the app flips `open`, and a controlled query hears it through `onQueryChange`.
  - **CommandPalette names are translatable.** `label` (default `"Command palette"`) names the dialog and `inputLabel` (default `"Search commands"`) names the search box.
  - **CommandPalette is a real combobox for screen readers.** The search box is `role="combobox"` with `aria-expanded`, `aria-controls` (the listbox id), `aria-autocomplete="list"` and `aria-activedescendant` (the highlighted option's id), so the highlighted row is announced as the arrow keys move it. Each group is a `role="group"` labelled by its heading.

  New checks: `verify-positioner-layer.mjs`, `verify-multi-select-enter.mjs` and `verify-command-palette.mjs` in silicaui-react; `verify:drawer-sheet` and new positioner cases in `verify:layering` in silicaui.

## 0.61.0

### Minor Changes

- e152dfc: Add an opt-in `components` option to the Tailwind plugin: `@plugin "@wizeworks/silicaui" { components: button, card; }` emits only those component stylesheets, in the same order as the full build. With no option the output is unchanged. Also add `chunkmarkers` (build tooling) that tags where each component starts.

## 0.60.3

## 0.60.2

### Patch Changes

- d2ab631: A stacked table now stays a block in an app that also uses Tailwind's own `table` class. The word `table` is a Tailwind utility too (`display: table`), and any app whose code contains it gets that utility, which outranked the stack's `display: block`. The rows still wrapped, but the table grew to fit its longest line, so a list with long names ran far past a narrow pane and scrolled sideways (one list measured 1040px wide in a 323px pane). The stacked table's `display: block` is now `!important`, below the breakpoint only, for `table-stack` and every `table-stack-sm` to `table-stack-3xl`. Wider than the breakpoint it is an ordinary table, as before.

  A stacked table that is hidden stays hidden: the important block skips a table with the `hidden` class or attribute, or a variant or important form of the class (`md:hidden`, `hidden!`). To hide a stacked table at some widths only, hide its wrapper instead of the table. Cells, rows, the body and the footer are unchanged, so a cell or row hidden with `hidden` still stays hidden.

## 0.60.1

### Patch Changes

- 23f70d9: A stacked table now skips hidden cells when it picks the row's first and last cells. A list that hides a column below a pane width with Tailwind's `hidden` plus a container variant (`hidden @xl:table-cell`), or with the `hidden` attribute, used to hand the name's own line to that hidden first cell, and a hidden last cell kept the button from the end. Now the first cell that shows takes the line and the last cell that shows sits at the end, however many hidden cells lead or trail the row. Tables with no hidden cells and no selection cell stack exactly as before.

  A first cell that only picks the row, a lone checkbox or radio (the bare `<Checkbox>`), stays at the start of the name's line instead of taking a line to itself: the name fills the rest of that line, the other cells move below, and the row is as tall as one without the checkbox. A cell that wraps its control in more markup opts in with `data-stack="select"`. When that cell is hidden, the name gets its own line as usual.

  "Hidden" is read from the `hidden` class or attribute, not from the computed display, so a cell that carries `hidden` counts as hidden even at a width where a variant shows it. Keep the stack breakpoint at or below the width where such a column appears (for example `table-stack` with `@xl:table-cell`). A Tailwind prefix such as `tw:hidden` is not recognized; use the `hidden` attribute there.

## 0.60.0

### Minor Changes

- ade2fcf: A table can stack its rows into blocks when its container is narrow, so a list fits a narrow pane instead of running past it and hiding its right-hand state and button. Add `table-stack` to a `.table` (or `<Table stack>` in React): while the table's container is narrower than 36rem, the header is visually hidden (a screen reader still reads it), each row wraps its cells with the first on a line of its own and the last at the end, and a cell with `data-label="Total"` shows that label before its value. Wider than that, it is an ordinary table. `table-stack-sm`, `-md`, `-lg`, `-xl`, `-2xl` and `-3xl` (or `stack="lg"` and so on) switch at 24, 28, 32, 36, 42 or 48rem instead, the same widths as Tailwind's container sizes. The switch is a container query, not a viewport one, and the table's parent becomes the query container by itself, so no `@container` is needed above it. Works with zebra, hover, every size, tfoot, light and dark.

  The React `<Table>` wrapper now carries a new `table-scroll` class instead of an inline `overflow-x: auto` style; it renders the same. Table sizes now set cell padding through `--table-pad-x` and `--table-pad-y`, at the same values as before. `TABLE_STACK_BREAKPOINTS` and the `TableStackBreakpoint` type are exported from `@wizeworks/silicaui-react`. New checks: `pnpm --filter @wizeworks/silicaui verify:table-stack`, `node verify-table-stack.mjs` in silicaui-react, and the browser probe `examples/playground/e2e/table-stack.spec.ts`.

## 0.59.3

### Patch Changes

- dc17876: A listbox Select's placeholder sits at the start of the trigger, where its value would. While nothing was chosen, Base UI still rendered the empty value span, and the trigger's `space-between` layout spread it, the placeholder and the chevron apart, so the placeholder floated in the middle of the box. The empty value now leaves the row while a placeholder shows. New check: `pnpm verify:select-placeholder`.

## 0.59.2

### Patch Changes

- a79fe0d: A closing dialog, drawer, command palette or lightbox lets clicks through. Base UI keeps the backdrop and popup mounted for their exit transition, and while they faded out they still covered the page: a click in that window landed on a backdrop that was already leaving and did nothing. Pressing Escape on a search and clicking the search box again at once opened nothing, and everything typed next was lost. Every backdrop and popup now drops pointer events while `[data-ending-style]` is set. New check: `pnpm verify:closing-overlays`.

## 0.59.1

## 0.59.0

## 0.58.2

## 0.58.1

## 0.58.0

## 0.57.0

### Minor Changes

- 9accc71: The five opt-in packages, driven by an engineer who reads `package.json` before the README and measures everything he is told: five engines on one screen, a keyboard instead of a mouse, a wall screen and a phone

  Found by the P07 persona run — Hiroshi Tanabe, 41, data-platform engineer at a
  logistics analytics firm in Yokohama, whose users read the dashboard on a wall
  screen in a dark operations room all night and on a phone over a ship's satellite
  link. Ten acts, thirteen defects, all fixed.

  **"Kept out of core so it stays lean" is true again.** Everything Silica wrote
  across all five opt-in packages weighs **29.6 kB** in a real build — a
  `SortableList`, a `DataTable`, a `RichTextEditor`, a `Chart` and a
  `ResizablePanelGroup` together, for less than a third of what `react` alone costs
  — and their CSS adds 0.5 kB gzipped. The claim was true about the design and false
  about the artifact when this run opened: one `Button` cost 301 kB because
  `silicaui-react` shipped as a single pre-bundled file no consumer's bundler could
  tree-shake. Fixed in act 1; 538 kB of JavaScript became 234 kB.

  **A refresh moved the selection to a different ship and told the app it had
  not.** `DataTable` never set `getRowId`, so row selection was keyed by position in
  the array. A fleet feed that drops a berthed vessel out of the middle shifts every
  row after it — the tick then belonged to a row number, not a ship. And the
  `onSelectionChange` effect did not depend on `data`, so the caller went on holding
  the row objects it was handed before the refresh, with a delay figure the table
  itself no longer showed. Rows with an `id` are identified by it now; a new
  `getRowId` prop covers data whose identity is something else.

  **A shipping line was painted the colour of a critical delay.** An earlier fix in
  this run spread the chart palette across the whole hue wheel, which runs straight
  through the reds and the ambers where `success`, `warning` and `error` live — five
  degrees from the theme's own "this is critical" red. The palette now reads the
  reserved hues out of the theme and spreads over what is left, and dropped from
  eight colours to six, because eight across the remaining arc is 28 degrees apart
  and only three degrees above the bar. A seventh series repeating the first is the
  better failure: obviously wrong beats quietly confusable.

  **Twenty-seven controls wore the browser's focus ring instead of the system's.**
  `.rich-text-editor-btn` had no `:focus-visible` rule, so it fell back to
  `outline-style: auto` — a value nothing in this codebase authors. Sweeping all 116
  component pages found the same thing on 26 more, across 17 families: carousel
  arrows and dots, number-field steppers, power-search chips, the tree toggle, the
  dropzone, wizard steps, dock items, the sidebar trigger, chip removes, the outline
  link, the diff resizer, range, stack and wordmark. All 27 now draw the system's
  ring, in the theme's colour, at the system's width. (Chromium adapts its own ring,
  so these were visible — this is consistency, not an accessibility failure, and the
  issue says so.)

  **A `-content` colour you write yourself was never checked.** The engine measures
  the ink it derives for you and accepted without a glance the ink you picked by
  eye — which is the one more likely to be wrong. A hand-authored
  `--color-error-content` measured 3.22:1 on its own `--color-error`, on the badge
  that says a ship is in serious trouble. The theme plugin now measures every
  declared pair and names both the number and the way out: _"black measures 6.14:1
  here"_.

  **`SortableList` paints a row and a drag handle, and said so nowhere.** Following
  its README produced a bordered box inside a bordered box whose contents fell 258px
  short of a 467px row, and a hand-rolled grip with no focus ring — because
  `.sortable-handle` exists, is prefix-dependent, and was not mentioned in the
  README, the props table or the types. `ctx.handleProps` carries the handle's class
  now, a single wrapper fills its row, `itemClassName` reaches the `<li>`, and the
  README describes the component.

  **Reordering without a mouse announced the database key.** _"Draggable item
  v-santa-catarina was moved over droppable area v-5"_ was the entire feedback
  channel for someone who cannot see the list move. A new `getItemLabel` gives the
  announcements a name and a position: _"MV Santa Catarina do Sul Navegação Costeira
  moved to position 2 of 9."_ The grip itself went from 45% ink to 65% — 2.88:1 to
  5.31:1 in the light theme.

  **And the smaller ones.** The resize divider moved 10% of the screen per arrow
  press, leaving a keyboard user six positions in the whole range; it is 1% now, and 51. A numeric column could not put its header over its numbers — `meta.align`
  moves both. The sort control was 20px tall. The chart's tooltip ran off the edge
  of a 278px chart and took the series names with it; it is confined. The table now
  sets `aria-busy` while it loads, and its `sortable` doc describes what it actually
  does.

- 9accc71: `md` is 16px now. It meant 14px in a button, 13px in a toggle-group and 12px in a badge, and nobody chose that

  **This changes how every sized component looks.** Read the migration note at the
  bottom before upgrading.

  Root `CLAUDE.md` RULE #3 says the body floor is 16px. Measured across every
  component module, counting only DEFAULTS — the size you get without asking for
  anything — **132 rules were under it, across 72 components**, including the base
  rule of `.btn`, `.input`, `.select`, `.textarea`, `.table`, `.alert`, `.toast`,
  `.badge`, `.tooltip`, `.tabs-tab`, `.menu` and `.label`. The system's default
  control size was 14px.

  And the ladders disagreed with each other. Sixteen components hardcoded their
  own, and there were **nine different ladders** among them, so `md` meant
  something different depending on which component you were looking at. Nothing
  could see it: a font size is an ordinary literal in a module, and no two modules
  are read together.

  ## What changed

  One ladder, declared once in `src/component-type.js`:

  ```
  xs  0.75rem   12
  sm  0.875rem  14
  md  1rem      16   ← the floor, and the default
  lg  1.125rem  18
  xl  1.25rem   20
  ```

  146 rules across 56 components: 14 ladders re-based, 83 other rules raised to the
  floor. `prose`, `pin-input` and `wordmark` keep their own ladders, by name and
  with reasons, because theirs already start at or above the floor.

  A probe holds it: every default must clear 16px, **and** every size variant must
  match the shared ladder — because without the second rule `md` drifts back one
  component at a time while the first still passes.

  ## Migrating

  **Everything gets one step bigger by default.** If a screen was laid out around
  14px controls, the fix is one prop:

  ```tsx
  <Button>Save</Button>            // was 14px, is now 16px
  <Button size="sm">Save</Button>  // 14px, as before
  ```

  The same applies to `Input`, `Select`, `Textarea`, `Table`, `Alert`, `Badge`,
  `ToggleGroup`, `FileInput`, `MultiSelect`, `SegmentField` and `TagInput`. Where
  you relied on the old default, ask for `sm`.

  If you had already written `size="lg"` to reach 16px, that is now 18px — drop the
  prop.

- 9accc71: Measure a declared colour's ink instead of guessing it, and repair five controls that were smaller than WCAG's minimum target.

  **The colour engine now uses the value it already holds.** `theme("color")` hands the
  Tailwind plugin each registered colour's VALUE, and a `@plugin ".../theme"` block
  hands it over even more directly — yet both fell through to a CSS lightness rule that
  cannot compare contrast. For roughly 2.3% of the colour space that rule picks the
  failing ink while a passing one sits unused (4.28:1 where white gives 4.91:1). A
  theme block now substitutes the measured ink, but **only** where the rule's pick is
  below AA, so every other emitted token is byte-identical to before. A colour declared
  in `@theme` is warned about instead of rewritten, because it is global and an ink
  emitted at `:root` would outlive any theme that later re-declares the colour.

  Two further silences are now named at build time: a role whose TEXT form cannot be
  read on its own surface (`text-<role>`, `link-<role>`, `btn-<role>-ghost`), and a
  value that is not a parseable colour at all — which previously emitted every class
  and painted a fill the browser discards, with no message anywhere. All of this is
  silent on the twenty shipped presets in both modes.

  **Five controls were under WCAG 2.2 SC 2.5.8's 24 x 24 px minimum** — the chip
  removes in `TagInput`, `MultiSelect` and `PowerSearch`, the `Carousel` dot and the
  `TreeView` toggle. Each keeps its drawn size and gains a full-size hit area, so
  nothing redraws. The carousel's indicator gap widened from `0.4rem` to `1rem` because
  neighbouring hit areas were overlapping by 9.6px.

  **Contrast repairs found alongside them:** `TagInput` and `MultiSelect` chips painted
  the raw role colour as text (2.78:1 in light) where the identical rule in
  `PowerSearch` already used the derived ink (6.42:1); an inactive `Carousel` dot used
  `--color-base-300`, the darkest surface in BOTH modes, so it measured 1.96:1 against
  a dark page. Five more rules painting a raw role as text were found in
  `CommandPalette`, `DataTable`, `SegmentField` and `Stat` once the guard meant to
  catch them was widened to see the accent-variable idiom the components actually use.

  `@wizeworks/silicaui-html`'s `contrastRatio` now quantises to 8 bits before
  measuring, matching what a screen receives — it was off by up to 0.09, though this
  changes no verdict across all 320 shipped token pairs.

  `@wizeworks/silicaui-react`: the fifteen portalled components that never mentioned it
  now carry the note that a popup leaves its `[data-theme]` island, and how to bring it
  back. Documentation only, no behaviour change.

- 9accc71: A real daisyUI migration, run end to end by a developer with low vision and a keyboard habit: what it costs, what is a drop-in, and the one thing that lets you do it a screen at a time

  Found by the P09 persona run — Gordon Pike, 61, six years into maintaining a
  fishing-tackle shop admin his daughter uses on an iPad while he works at 150%
  zoom in dark. Eight screens, 2,400 products, 76 daisyUI classes across 28
  component families, migrated in place. Ten acts, two defects, both fixed.

  **`Steps` could only go across the page.** daisyUI has `steps-vertical`; Silica
  had nothing — not a prop, not a class, and the CSS module's first line said so:
  _"a horizontal progress tracker"_. Its neighbour `Stats` has had `vertical` since
  it shipped, so the answer was yes for one component and no for the next with
  nothing saying which. `<Steps vertical>` ships now, spelled the way `Stats`
  spells it, and the colour variants needed no change because a connector is still
  a connector after it has been turned ninety degrees.

  **The site sold itself to daisyUI users and had nothing for them.** `"daisyUI
alternative"` is in the site's own keywords, and searching the docs for
  "daisyui", "migrate", "migration" or "daisy" returned **nothing at all** while
  "button" returned Button. No page existed under any name. There is one now, and
  every number in it came from the migration rather than from an estimate:

  |                                      |                            |
  | ------------------------------------ | -------------------------- |
  | daisyUI classes in the app           | **76**, across 28 families |
  | Replaced by a Silica component       | **74**                     |
  | Silica components it took            | **45**                     |
  | Lines of code                        | **730 → 819** (+12%)       |
  | Components with no Silica equivalent | **1**, now fixed           |

  **The section that goes first is the one about doing it gradually.** daisyUI and
  Silica both own `.btn`, `.card`, `.table` and `.badge`, so "keep the old system
  on one screen" is two stylesheets fighting — unless Silica is namespaced, which
  it can be. A third app in the artifact loads **both plugins in one build** with
  `prefix: sx-`, and the built stylesheet has 81 rules on `.btn`, 14 on `.sx-btn`,
  and not one Silica class name without its prefix. A forty-screen app can be
  migrated a screen at a time.

  **What the migration does not change is the code.** Every `useState`, every
  handler, every bit of filtering and paging in those eight screens is byte-for-byte
  what it was on daisyUI. The diff is markup.

  **And what it gives back.** Three of the five swaps that were not one-for-one
  arrived with behaviour the app did not have: `AlertDialog` brought a focus trap,
  a scroll lock, escape handling and focus return where `modal modal-open` had
  none; `Tabs` brought arrow-key movement where a `tab-active` class the app
  maintained itself had none; `Pagination` replaced three hand-rolled buttons with
  numbered pages and the aria to match.

  The guide publishes **no hours**, on purpose, and says so in those words: the
  migration behind it was not done by a person at a keyboard, so a figure in hours
  would be invented. What it publishes instead is the shape of the work — how many
  call sites move, how many are mechanical, and which five need a decision.

### Patch Changes

- 9accc71: The site builder, driven by someone who has never seen a developer tool: her work survives, her pages get real addresses, and the text she publishes is readable

  Found by the P03 persona run — Marlene Okonkwo-Bright, 58, who has run a dance studio in
  Leeds for 22 years, builds a seven-page site with an eleven-row class timetable, and
  publishes it. Twenty-three defects, twenty-two fixed. What follows is what changes for
  anyone building on these packages.

  **Her work now survives the tab closing mid-sentence.** Inline editing held new
  characters in a `contentEditable` and wrote them into the document only on blur or
  Enter, and the draft store persists the _document_ — so the sentence being typed right
  now lived nowhere durable. She typed a full sentence, the tab closed, and seven pages
  came back without it. Both canvases now commit on `pagehide`/`visibilitychange` through
  one shared hook, and both builders write through synchronously once the page is hiding,
  so the ordering of those listeners cannot matter. A killed process still loses the
  sentence in progress; the store's own header comment now states that limit instead of
  promising otherwise.

  **A page's address follows its name.** Renaming a page changed only its label, so a
  seven-page site published as `/page-2` through `/page-7`. A derived slug now follows the
  rename, and `slugify` drops apostrophes rather than turning them into separators —
  `Marlene's story` is `/marlenes-story`, not `/marlene-s-story`, which reads as three
  words one of which is the letter s.

  **Deleting a page says what points at it.** `Editor.linksTo(slug, exceptPageId)` counts
  links across every page, the frame and every symbol master, and the delete prompt uses
  it: _"One link elsewhere on your site points at this page. It will be left pointing at
  nothing."_ It counts, it does not block, and it stays silent when there is nothing to
  say.

  **Text meant to be read is no longer faded, and a table on a public page clears the type
  floor.** Eleven places handed authors `text-base-content/70` on body copy — including
  the Insert panel's **Text** item, so every paragraph anyone inserted started faded. All
  eleven are solid ink. The Table item inserts `table table-lg` (16px cells) rather than
  the bare 14px default, which is right for the dense admin grids the component is mostly
  used for and wrong for a class timetable parents read. `.table`'s own default is
  unchanged.

  **A pasted date is parsed or refused, never invented.** `2026-12-18` pasted into a date
  field became **10/12/2186**: digit groups were mapped by the locale's display order
  (ISO is year-first in every locale), and "a `Date` constructed" was used as the validity
  test, which it is not — `new Date(2018, 2025, 12)` is a perfectly good date in 2186. ISO
  input is now hand-parsed with no `Date` involved, every route is range-checked against
  the real length of the month, and anything that fails returns null instead of a
  plausible wrong year.

  **Other builder repairs from the same run:** the left rail can no longer be dragged
  narrower than its own tabs; 33 components that arrived as machine keys (`AvatarGroup`,
  `FieldsetLegend`) read as English; a table's three nested "Table" rows in the Navigator
  are distinguishable; Undo names what it is about to take back (_"Undo — remove an
  element"_); a reload lands on the page she was editing with her selection intact; the
  link field offers her own pages instead of asking her to type an address from memory;
  duplicating a table column keeps every row the same width; a locked node is no longer
  draggable on the canvas, matching the Navigator and the locking spec; and naming a page
  returns focus to the button that opened the field instead of dropping it on
  `document.body`, which left a keyboard user restarting from the top of the document.

  **`@wizeworks/silicaui`:** a tab panel is in the tab order (`tabindex="0"`) and had
  `outline: none`, so Tab moved focus and nothing on screen changed. `.tabs-panel` now
  carries the same ring `.tabs-tab` already had, under `:focus-visible` only — so it
  appears for the keyboard arrival and not for a click, which is what the original rule
  was protecting.

  **`@wizeworks/silicaui-react`:** the colour picker's hex field had no accessible name;
  it now points at the visible "HEX" label.

  The artifact is in `docs/personas/artifacts/p03-bright-step-studio/` — seven pages
  served under a strict CSP with no `'unsafe-inline'`, built by driving the real builder,
  with 0 text runs under WCAG AA and 0 console errors.

- 9accc71: A scrollbar thumb you could not see in any theme the system ships, and a carousel dot under the bar in half of them

  P07 noticed both faded "the same way the drag handle did", tried to measure it in
  a browser, could not pin down that page's theme state, and **refused to publish a
  figure it could not stand behind**. That was the right call, and the reason the
  browser was the wrong instrument: the question is not "is it visible in one
  page's theme" but "is it visible in every theme a consumer can pick".

  Computed instead from the declared tokens of all 20 shipped themes, in both
  modes, over all three surfaces — 120 combinations, the same corpus the builder's
  chrome-ink check uses for text. The bar is **3:1**, WCAG 2.1 SC 1.4.11 Non-text
  Contrast, which is what applies to a control rather than to words:

  ```
  .scroll-area-thumb        25% ink   worst 1.60:1   under 3:1 in 120 of 120
  .scroll-area-thumb:hover  40% ink   worst 2.22:1   under 3:1 in  60 of 120
  .carousel-dot (inactive)  45% ink   worst 2.49:1   under 3:1 in  57 of 120
  ```

  **The thumb failed in all 120.** The scrollbar is `opacity: 0` until you hover or
  scroll, so it faded _in_ to 1.60:1 — a scroll affordance you still cannot see
  once it has arrived. And the dot is the control that changes slide; "inactive"
  there means _not the current slide_, not _disabled_, so 1.4.11's
  inactive-component exception does not apply.

  |                            | before | after   | worst             |
  | -------------------------- | ------ | ------- | ----------------- |
  | `.scroll-area-thumb`       | 25%    | **55%** | 1.60 → **3.22:1** |
  | `.scroll-area-thumb:hover` | 40%    | **70%** | 2.22 → **4.77:1** |
  | `.carousel-dot` inactive   | 45%    | **55%** | 2.49 → **3.22:1** |

  53% is the lowest alpha that clears 3:1 in all 120; 55% is that floor with
  margin. The active dot is untouched — it is `--color-primary` and three times as
  wide, so it carries hue and size, neither of which depended on the others being
  faint.

  A probe now guards the class, wired into the root `verify` chain: it composites
  every faded-ink background in every component over all 120 surfaces. Default
  strict, exempt by review — the two exemptions are hover tints and are named in
  the file with the reason, because a hover highlight is not information needed to
  identify a control when the pointer is already on it. It proves its own
  arithmetic before judging anything (black-on-white must read 21.0, white-on-white
  1.0) and was shown to fail before it was trusted.

- 9accc71: The email builder, driven by someone who sends a newsletter to 4,100 people every Thursday: the same email again for another shop, one word changed everywhere at once, a broken link he can see, and an email that fits a phone

  Found by the P04 persona run — Reuben Halloway, 36, marketing lead at a three-shop
  independent bookshop in Bristol, who builds his weekly newsletter, duplicates it for
  three shops, gets the offer code wrong, and sends it. Sixteen defects, all fixed. What
  follows is what changes for anyone building on these packages.

  **An email can be copied.** The template switcher could add one and delete one, so the
  second version of an email that already existed had to be built again from a starter and
  retyped word for word — and one send per shop, per region, per language, per list is the
  ordinary shape of the job, not an edge case. `EmailEditor.duplicateTemplate(id)` and a
  Duplicate button in the switcher. The copy gets fresh node ids throughout, so editing one
  never reaches into the other, and it _keeps_ its locks: unlike duplicating a single node,
  the copy IS the same email for another audience, and a footer the host pinned into the
  original belongs in it just as much.

  **And so can a page.** The identical gap sat in the site builder's Pages panel.
  `Editor.duplicatePage(id)`, same Duplicate button, with one difference that matters — the
  copy's address is derived from its new name rather than copied, because two pages cannot
  share a route.

  **You can find a word across every email in a project, and change it everywhere in one
  press.** The offer code went out wrong and sat in twelve places — four per email, three
  emails — and _six of the twelve were on no screen the author was looking at_: the subject
  and preview text live behind a tree row, and the code in a button's link is invisible on
  the canvas. There was nothing at all for finding a word. There is now a Find page on the
  left rail. It searches every template, including the fields that are not on screen, it
  says how many places before you start, and Change-all is one undo step however many it
  touched. The search is exact text including capitals, it never matches inside markup
  (a replace of "a" must not rewrite `<a href>`), and it never touches colours, sizes or
  class names.

  **A merge token nothing resolves is marked on the canvas.** The site canvas has outlined
  an unresolvable reference for a long time; the email canvas did not. The cost showed on
  the first real send: the shipped newsletter starter's own footer carries
  `<a href="{{unsubscribeUrl}}">Unsubscribe</a>`, no host declared that reference, and a
  whole newsletter was written, reviewed and composed with no warning anywhere — leaving
  every subscriber an unsubscribe link pointing at the literal characters. Same dashes,
  same warning colour, same `data-sui-unresolved` hook as the site canvas.

  **Emails fit a phone.** Every email this projector produced was 600px wide on a 360px
  screen. The mobile rule fired and stacked the columns; the body stayed 600px, so a phone
  either shrank the whole message to 60% — a 14px footer arriving at about 8px — or scrolled
  sideways. `max-width:100%` on a fixed-pixel element inside an auto-layout table looks like
  responsiveness and does nothing, because the percentage resolves against a containing
  block that is sized by its own content. Images are now fluid up to the size the author
  chose, the body table is fluid with a `max-width`, Outlook gets a real 600px shell through
  a conditional comment, and the media query narrows the body as well as the columns.

  **A stock button is big enough to press.** 16px of label in an 18px line box with 8px of
  padding is 34px tall — under the 44px minimum a thumb reliably hits. The padding default
  was written out in three places; it is one exported constant now, and it is 14.

  **The email projector will not emit a URL it would not follow.** It escaped every URL and
  checked none of them, so the formatting bar's Link button — which builds a real anchor out
  of whatever it is handed — put `javascript:` straight into the document and out into the
  composed email. Harmless in an inbox; live script on the "view in browser" page, which is
  the sender's own domain. `isSafeUrl` is now exported from `@wizeworks/silicaui-html` (it
  already handled `" javascript:"`, a newline inside the scheme, and the relative path that
  merely contains a colon) and runs on all nine URLs the email projector writes. An unsafe
  anchor inside a text block loses its href and keeps its words. The Link button refuses one
  up front, in plain English, rather than letting an author believe they made a link that
  quietly is not one.

  **The builder's own labels are readable ink.** Eleven `text-base-content/70` fades on text
  a person reads to operate the email builder — every Inspector field label, every group
  heading, the empty state, the breadcrumb, the canvas hints. Not a contrast failure, but a
  fade used as a default is exactly what the rule exists to stop. Icons, the breadcrumb
  separator and the attribution mark keep theirs.

  **`pnpm verify` now fails on a raw control character in source.** While fixing the URL
  guard, a regex that read `/<a\b…/` turned out to contain a literal backspace byte where
  the word-boundary escape was meant — and two more of them sat inside a live test
  assertion, where `!regex.test(html)` had been unconditionally true since the day it was
  written. A check that cannot fail is worse than no check. The new scan found two further
  cases the hand sweep missed, one of them in a shipped React component and one in the scan
  itself.

## 0.56.0

### Minor Changes

- 7755923: Follow the visitor's operating system for light/dark, and say something when the plugin
  is not wired up.

  **`prefersdark`, a new opt-in plugin option.**

  ```css
  @plugin "@wizeworks/silicaui" {
    prefersdark: true;
  }
  ```

  Emits `@media (prefers-color-scheme: dark) { :root:not([data-theme]) { … } }`, so an app
  follows the OS on first paint with **no theme script** — no flash of the wrong theme,
  and nothing for a strict CSP to refuse. An explicit `data-theme` still wins, so a stored
  choice beats the OS and a theme island beats both.

  The unthemed root becomes a full Silica surface, not just a set of tokens: it gets the
  **surface paint** (`--color-base-100` behind the text, the theme's `--font-sans`, the
  16px reading anchor, the grain if `--noise` is on) **and the global type ramp** — bare
  `<h1>`–`<h6>`, `<p>`, `<small>` and `<blockquote>`.

  That second one matters most. Turning `prefersdark` on means _not_ setting `data-theme`,
  and the type ramp was scoped to that attribute — so an app that followed the
  documentation had no typography at all and every `<h1>` rendered at 16px/400,
  indistinguishable from a paragraph. Both the paint and the ramp now read one shared
  `surfaceScopes()` list, so the two opt-ins cannot come apart again.

  The paint is also declared once rather than inside the dark media query. It names
  `var(--color-base-100)`, so it follows whichever palette is live — which fixes the
  light side, previously left on the browser's white instead of the theme's `oklch(98% …)`.

  Default **off**: nothing changes for an existing app until it asks. If you turn it on,
  do not also hardcode `<html data-theme="light">` — that makes the rule unmatchable and
  silently disables it.

  **`ThemeController` no longer writes a theme nobody chose (bug fix).**

  It previously set `data-theme` on mount unconditionally, falling back to the first theme
  in `themes`. Merely rendering the control therefore stamped `data-theme="light"` and
  overrode the visitor's OS — with no symptom beyond a light page on a dark machine, and
  it defeated `prefersdark` entirely.

  It now writes only once something has actually chosen: a controlled `value`, an explicit
  `defaultValue`, a stored choice, an attribute already on the target, or a click. It also
  reads `prefers-color-scheme` once after mount so the icon shows the theme you are
  actually looking at, without writing the attribute.

  Every case that wrote before still writes. Only "nobody has chosen yet" changed.

  **A missing `@plugin` line is no longer silent.**

  Forgetting it produced an unstyled page and nothing else: components went on rendering
  `class="btn btn-primary"`, the classes resolved to no rules, and there was no build
  error, no console warning and a clean `200`. Tailwind's own utilities kept working, so
  the result read as deliberate rather than broken.

  The plugin now emits one sentinel custom property, `--sui-plugin: 1` on `:root`, and
  `@wizeworks/silicaui-react` reads it once per page in development. When it is missing you
  get a `console.error` naming the problem, the consequence and the exact CSS to add. A
  custom property rather than a class, because `prefix:` renames classes and leaves custom
  properties alone — so a prefixed install tests the same thing.

  Development only, stripped from production builds, and deferred to the `load` event so a
  stylesheet still in flight is never reported as a missing plugin. Nothing reads the
  sentinel's value, only whether it exists — it is safe to treat as internal.

  **Naming the wrong package in `@plugin` now says so.**

  `@plugin "@wizeworks/silicaui-react"` — an easy line to type, since that is the package
  you import components from — failed with `b is not a function` from inside Tailwind's
  minified internals, naming no package, no cause and no fix.

  `@wizeworks/silicaui-react`, `@wizeworks/silicaui-html` and `@wizeworks/silicaui-behaviors`
  now each throw one sentence saying they are not the Tailwind plugin, naming
  `@wizeworks/silicaui` and showing the line that fixes it. No existing export changed; a
  default export on these entry points had no prior meaning.

  **`h1` and `h2` are fluid.**

  They were flat `2.25rem` / `1.875rem` — 36px on a 360px phone and 36px on a 27" monitor.
  A 68-character page title set five lines and 198px at 360px, a quarter of the screen
  before any content.

  Both now use `clamp(…cqi…)`, the same shape `display-1`–`display-3` already use:

  ```
  h1   clamp(1.75rem, 1.15rem + 2.6cqi, 2.25rem)    28 → 36
  h2   clamp(1.5rem,  1.05rem + 2cqi,   1.875rem)   24 → 30
  ```

  **Nothing changes above roughly a 680px container** — both sit at their present size and
  are flat there, so desktop output is identical. `cqi` rather than `vw` means a heading
  sizes to the column it is in, which is the right answer inside a sidebar layout.
  `h3`–`h6` are unchanged; 24px and below already set fine on a phone.

  **Polymorphism has one name: `render`.**

  `SidebarItem`, `Text`, `BlockquoteCite` and `Wordmark` took `as={Component}` while
  `Button`, `Badge`, `Card` and `PowerSearch` took `render={<Element />}` — two names for
  one concept, so a line copied from a Button to a SidebarItem was a type error with no
  hint as to the right spelling.

  All four now accept `render`, through the same implementation the others use. `render` is
  preferred: the element carries its own props and they are type-checked against it
  (`render={<Link href="/x" />}`), which `as` plus a widened parent cannot do. **`as` still
  works everywhere it did** and is marked deprecated, so nothing breaks.

  **`search_docs` can be searched in words (`@wizeworks/silicaui-mcp`).**

  `search_docs("app shell")` returned nothing while `search_docs("appshell")` returned
  seven results — every matcher was a single literal substring test of the whole query, so
  any component whose name is two words was unreachable by the words: `AppShell`,
  `DataTable`, `EmptyState`, `CommandPalette`, `NumberField`, `TreeView` and most of the
  React surface.

  The query now splits into terms, every term must match, and each name is indexed both as
  written and word-split — so `AppShell` answers to `appshell`, `app shell` and `shell`.
  Applied to all ten matchers rather than the one that was reported.

  **`neutral` is readable as ink in dark (bug fix).**

  `btn-neutral btn-ghost`, `badge-neutral badge-soft` and every other non-solid `neutral`
  variant painted `--color-neutral` as TEXT on the base surface. The dark palette keeps
  `neutral` dark on purpose — it is a fill, a subtle chip a shade lighter than the page —
  so as ink it measured **1.5:1** against a dark surface. Column headers, nav labels and
  `neutral` status chips were effectively invisible at night.

  The solid form is unchanged and still measures 10.4:1. Only the ink form moves, to
  `--color-base-content`, which is what an uncoloured control already used: every rule reads
  `var(--btn-accent, var(--color-base-content))`, so `btn-neutral` had been overriding the
  right answer. Applied in the shared generator, so it reaches all 28 coloured families and
  the builder's runtime cascade alike.

  `verify-token-contrast.mjs` gained the direction it never tested — a role colour measured
  as ink on `base-100`, for every role and both modes.

  **`SearchInput` and `PasswordInput` take `className` on their outer box (behaviour change).**

  `className` used to land on the inner `<input>` while the `input-group` that positions the
  search icon, the clear button and the show/hide toggle kept its own width. So
  `<SearchInput className="w-96" />` inside a wide container left the clear button stranded
  against the container's edge — measured at **718px** from the field it belongs to, and
  480px for `PasswordInput`'s toggle.

  `className` now goes to the group, which is the visible control, and the new
  `inputClassName` styles the field itself. Most existing uses are typography
  (`font-mono`, `text-center`), which inherit from the group and land the same either way;
  width, max-width and margin classes start working the way they read.

  **`.sidebar-item` gets a 44px minimum tap target on touch devices.**

  Rows computed to 37px, under WCAG 2.5.5, Apple's 44pt and Android's 48dp — which bites
  in a long nav list under a thumb. Scoped to `@media (pointer: coarse)`, so desktop
  sidebar density is unchanged.

  **Text that a person reads no longer fades (RULE #3).**

  Thirteen components faded readable text with `opacity` — a menu, dropdown, select and
  footer group heading at 55–60%, every breadcrumb link at 70%, a chat bubble's byline and
  delivery line, a countdown's unit label at 11px, a phone dock's icon **and its label** at
  55%, and the description line in an alert and a toast.

  Four of them were below WCAG AA on the rendered page, in a theme:

  ```
  .dock-item        2.66:1 light,  3.13:1 dark   ->  7.99 / 7.87
  .menu-title       3.87:1 light                 ->  16.71
  .countdown-label  4.39:1 light                 ->  15.28
  ```

  Nothing in the repo could have reported this. `verify-token-contrast.mjs` measures
  tokens, so an `opacity` sitting on top of a perfectly good token is invisible to it, and
  `verify-readable-ink.mjs` — the probe written for the rule that bans `/opacity` by name —
  only ever matched the `color-mix(…, transparent)` spelling.

  The fade is simply removed in each case; nothing replaces it, because the hierarchy was
  already carried by scale, weight and case (11–12px, 700, uppercase against 14px regular
  items). The dock's active item was already marked with a real accent colour, so the fade
  on the others was buying nothing; it now hovers to that colour instead. Glyphs, dividers,
  handles, drag states, disabled controls and placeholders are untouched — a toast's close
  "×" still sits at 70% beside an action button that no longer fades.

  `verify-readable-ink.mjs` now checks `opacity` as well, with the same written-reason
  allow list; two bugs in its own selector matching (an attribute selector truncated at the
  first `]`, and the `:disabled` pseudo-class missing from the allow list) are fixed too.

  **A role colour now has an ink form as well as a fill form (visual change, light mode).**

  A palette tunes each role as a **fill**: light mode's `warning` is `oklch(80% 0.11 85)`, a
  soft amber that carries near-black `warning-content` at 8.8:1 and is right behind a label.
  The same value used **as** the label, on a 98% surface, is **1.77:1**.

  So `soft`, `outline`, `ghost` and `link` were unreadable in light for most roles —
  **fifteen of twenty-one** role × variant pairs below AA:

  ```
  warning  soft 1.64   outline/ghost 1.78
  success  soft 2.13   outline/ghost 2.41
  info     soft 2.34   outline/ghost 2.67
  accent   soft 2.55   outline/ghost 2.96
  error    soft 3.66   outline/ghost 4.42
  ```

  No single lightness fixes it — the two uses pull opposite ways. So the ink is **derived**
  from the fill and both ship. Every coloured family gains `--<root>-ink` beside its
  existing `--<root>-accent`:

  ```css
  --btn-ink: oklch(
    from color-mix(
        in oklab,
        var(--color-warning) 50%,
        var(--color-base-content)
      ) l calc(c * 2) h
  );
  ```

  Mixing halfway toward `--color-base-content` moves the colour toward whatever the current
  surface uses as ink — darker on a light page, lighter on a dark one — so it is correct in
  **every** theme, including one a host invents at runtime, with no light/dark flag to set
  and no way to set it backwards. The mix costs about half the chroma, so the second step
  multiplies it back; 89–134% of the original chroma survives, and nothing washes out.

  **In the browser, all 40 role × variant pairs now pass AA in both themes.** Worst light
  case `warning soft` **1.64 → 5.15**; worst dark case `error soft` 7.30.

  **Only text moved.** `--<root>-accent` still holds the raw colour and still drives every
  fill and tint, so **solid variants are unchanged** and `btn-outline:hover` still fills with
  the raw colour under its matching `-content` (measured 8.72:1). What moved: `color:` on
  soft/outline/ghost/dash/link, the button spinners, and the resting outline/dash border on
  Button, Badge and Alert — a border drawn round a label in the label's own colour has to
  move with it.

  The ink variable is emitted from the shared generator, so it reaches all 28 coloured
  families and a colour invented live in the theme editor identically.

  `verify-token-contrast.mjs` now measures the derived ink rather than the token, and reads
  the mix ratio and chroma multiplier back out of the generated CSS so the probe and the
  stylesheet cannot drift apart.

  **A busy `Button` no longer drops the keyboard user's focus (bug fix).**

  `<Button loading>` passed `disabled || loading` to the native `disabled` attribute, and
  when the element a keyboard user is standing on gains `disabled`, the browser moves focus
  to `<body>`. So pressing Enter on a submit button left them with no focus anywhere for the
  length of the request — no ring on the page, the next Tab restarting from the top of the
  document, and a screen reader losing its place with `aria-busy` set and nothing focused to
  announce it.

  Busy now goes through `aria-disabled` (with activation stopped explicitly, since
  `aria-disabled` is advisory) and `disabled` is kept for a real, lasting disabled. **Nothing
  about the look changes** — `&:disabled, &[aria-disabled='true']` already shared one rule and
  the spinner already keyed off `aria-busy`. The polymorphic `render` path always worked this
  way; only the native `<button>` differed from it.

  `verify-busy-keeps-focus.mjs` fails the build on a native `disabled` derived from a busy
  state, following the derivation one hop.

  **A role colour painted as text goes through the ink derivation everywhere (bug fix).**

  Fifteen rules across twelve components wrote a role token straight into a `color:` — the
  required-field asterisk, the validator message, upload errors, an active menu item, prose
  links and more. Those bypassed the ink form entirely: the asterisk measured **4.42:1** in
  light, while `verify-token-contrast.mjs` reported `error` at 9.56 because it measures the
  derived value.

  The derivation moved to `lib/ink.js` so both callers share one formula, and all fifteen use
  it. The asterisk is now **9.57:1** in light and 8.45 in dark, and still unmistakably red.
  `verify-ink-derivation.mjs` fails the build on a bare role token in a `color:` declaration;
  `--color-base-content` and `--color-<role>-content` are exempt, because those already are
  inks.

  **A `DialogHeader` puts a description under the title, not beside it.**

  `.dialog-header` is a `space-between` row, right for a title and a close button. Putting a
  `DialogTitle` and a `DialogDescription` in it — the obvious reading of the name — squeezed
  the title into half the popup and wrapped it. The bar now wraps and `.dialog-description`
  takes a full basis, so title + close still sits on one row and a description takes its own.
  `.drawer-header` had the identical shape and gets the identical fix; `AlertDialogHeader`
  re-exports Dialog's.

  **`text-<role>` paints the ink form, not the fill (visual change, light mode).**

  A palette tunes a role as a fill, so in light `text-warning` put `oklch(80% 0.11 85)` on a
  98% surface and measured **1.78:1**. Five of the seven chromatic roles were under AA that
  way — while `<Button color="warning" variant="ghost">` measured 5.60 on the same page,
  because the component layer had already been given an ink form. RULE #1 names Tailwind
  utilities as the other half of the sanctioned toolbox, so the sanctioned path produced the
  worst text on the page.

  ```
                light before → after
  text-warning     1.78 → 5.60
  text-success     2.41 → 6.46
  text-info        2.67 → 6.89
  text-accent      2.96 → 6.88
  text-error       4.42 → 9.57
  ```

  All seven pass AA in both themes now. **`bg-` and `border-` are unchanged** — a background
  IS the fill form, and a border is a boundary under a different threshold. `base-*` and every
  `-content` token are skipped, because those are already inks.

  The rules are emitted in the utilities layer with the `[class]` specificity bump the `soft`
  family already uses: a base-layer rule is outranked by Tailwind's own utility for any colour
  whose literal class appears in scanned source, which would have fixed only the colours
  nobody uses.

  **`search_docs` answers the words people type, and says when it relaxed a query.**

  Forty-one ordinary phrases were run against the server; thirty-three worked and eight
  returned nothing while the component sat right there — `status history`, `activity feed`,
  `audit trail` and `history` for Timeline, `snackbar` and `toast message` for Toast, `loader`
  for Skeleton, `user picture` for Avatar.

  Two causes. Some are true synonyms that no normalisation reaches (`snackbar`/`toast`), now
  covered by a fifteen-entry alias table. The rest were strictness: `toast` returns 12 and
  `message` returns 22, but `toast message` returned **0**, because no single entry carries
  both. A query that matches nothing now drops its least specific word and runs again — the
  AND is kept, so precision is kept, and OR was measured and rejected for burying the answer.

  A relaxed search returns a `search-note` first, naming the word it ignored. Nothing that
  returned results before returns anything different.

  **A controlled segmented date or time field can be typed into (bug fix).**

  `DateInput`, `TimeInput` and `DateTimeInput` exist so a person can put their hands on the
  keyboard and type the date instead of hunting through a calendar. That was false for every
  **controlled, empty** field, for as long as the components have existed.

  `onValueChange` only fires with a whole value, which is the right contract — a parent must
  never be handed the 4th of no month. But it means the keystrokes before the last one are
  not representable in the parent, and the components kept their own cells only for the
  uncontrolled case, deriving them from `value` otherwise. So each digit reported `null`, the
  parent's `value` stayed `null`, and an effect put the placeholders back before the next
  digit arrived. An empty controlled field could never reach a complete date at all; only
  pasting one worked.

  A field that starts full was typeable, which is why this survived: the fields people looked
  at were seeded with today's date.

  The segments are now the component's own state whether controlled or not, and `value` syncs
  down only when it disagrees with what the cells already say. A `null` value beside
  incomplete cells is somebody part-way through typing, never a parent clearing the field.
  Clearing one segment also stops clearing its neighbours — a single Backspace on the month
  used to empty the day and the year with it.

  `verify-segment-typing.mjs` runs the keystrokes against all three components, because every
  part of this typechecked.

  **`Timestamp` puts the exact time on every relative label.**

  The `title` was keyed on the format rather than on what got rendered: `format="auto"`
  carried one whether it landed on "2 minutes ago" or on "Jul 8", and an explicit
  `format="relative"` carried none. So "2 weeks ago" — the one label that is a summary and
  cannot be quoted — was the one case with no way to reach the real date.

  The tooltip now follows the rendered label: present wherever the text is relative, absent
  where the text is already the answer. `verify-timestamp.mjs` covers it.

## 0.55.0

## 0.54.0

### Minor Changes

- d57570c: The mockup browser's traffic lights are themed, and its toolbar actually lines up

  The dot cluster was positioned by two hand-tuned magic numbers that were copied from the window
  titlebar and never re-derived for the browser toolbar, which is a different height. Both were wrong,
  and the arithmetic says so:

  - **Vertically**, the dots sat at a fixed `top: 0.875rem` — correct for the 2.25rem titlebar, but
    the toolbar is 2.75rem, putting the address bar's centerline at 1.375rem and the dots' at 1.175rem.
    Off by 0.2rem, which is exactly the "the URL bar is not aligned" you can see in a screenshot
    without measuring anything.
  - **Horizontally**, the cluster ends at `1rem + 2 × 1rem + 0.6rem = 3.6rem`, but the toolbar reserved
    `padding-inline-start: 3.5rem`. The address bar was overlapping the third dot by 0.1rem.

  The geometry is now single-sourced — dot size, step, and inset are declared once, and both frames
  derive their padding and centering from them, so the two can't drift apart again. The toolbar centers
  its dots against itself (`top: 50%`) rather than against a constant, which also means custom
  `toolbar` content that grows the bar keeps the dots on the address bar's centerline instead of
  stranding them near the top.

  ### The dots carry theme color

  Close / minimize / zoom now read `--color-error`, `--color-warning`, and `--color-success`. They were
  previously three copies of `currentColor` at 30%, which is a muted default doing no work — the exact
  thing soft is not supposed to be. Because they resolve through the token roles rather than literal
  values, **a theme gets correct traffic lights for free**: no per-theme CSS, and they re-resolve on a
  `data-theme` island the same as everything else. The single-element-plus-`box-shadow` trick still
  holds, since each shadow carries its own color.

  `.mockup-plain` restores the neutral, colorless dots for anyone who wants the old look:

  ```tsx
  <MockupBrowser url="https://silica.ui" className="mockup-plain">
    …
  </MockupBrowser>
  ```

  ### The URL is readable

  `.mockup-browser-input` faded its text to 65% ink on the grounds that it's fake chrome. But the
  domain in a mockup is usually the whole reason the mockup is on the page, so it reads as real text
  and gets real ink. The corresponding exemption in `verify-readable-ink` is gone rather than left
  sitting there describing a rule the CSS no longer follows.

## 0.53.0

### Minor Changes

- cba5df1: A horizontal strip now says so when there is more of it off-screen — and `Tabs` does it on its own

  `overflow-x: auto` on its own is a trap on anything that can be dragged narrow. The content stays
  reachable, but the only thing announcing it exists is a scrollbar that overlay-scrollbar platforms
  (macOS, iOS, Android) never draw until you are already scrolling. A tab strip that ends at
  "Activity" with Documents and Details past the edge does not have those tabs, as far as the person
  looking at it is concerned.

  ### `ScrollStrip`

  ```tsx
  <ScrollStrip label="filters" trackClassName="gap-2">
    {filters.map((f) => (
      <Badge key={f}>{f}</Badge>
    ))}
  </ScrollStrip>
  ```

  Prev/next controls mount the moment the content stops fitting, and they are **in flow**, not
  overlaid — an overlaid chevron covers the item at the edge, which is exactly the item you were
  trying to read. At an end a control disables but keeps its footprint, so the strip never jumps
  sideways.

  That pairing is load-bearing rather than cosmetic: mounting a control narrows the scroller, which
  can create the very overflow that justified it — remove it and the overflow goes, so it comes back,
  forever. Overflow therefore decides whether the **pair** is mounted and position decides only
  whether each is disabled.

  Also handled: RTL (`scrollLeft` runs negative, and the glyphs turn around), `prefers-reduced-motion`
  (owned in CSS, so the buttons inherit it with no branch in the JS), an opt-in `fade` that clears
  itself at whichever end is not clipped, and a keyboard tab stop on the scroller **only** when
  nothing inside it already has one.

  New: `.scroll-strip` / `-track` / `-control` (+ the `xs`–`xl` ramp and `-faded`) in the CSS plugin,
  a `ScrollStrip` macro and `scroll-strip` behavior for the framework-neutral layers, and a
  `chevronLeft` glyph the bundled Lucide set was missing.

  ### `Tabs` carries it without a wrapper

  `TabsList` gains `scrollable` (**default `true`**), so overflowing tabs announce themselves with no
  change at any call site. Requiring every consumer to remember a wrapper is the papercut, not the fix.

  The list itself becomes the scroller rather than gaining a div around it, so Base UI's moving
  indicator keeps measuring against the same box. Two consequences worth knowing:

  - **Layout.** An `inline-flex` list shrink-wraps its content and therefore can never detect that it
    overflows — a scrollable list has to be constrained by its parent, so the wrapper is block-level
    and fills the available width. The tabs still shrink-wrap and stay left-aligned, and the baseline
    rule still ends at the last tab. Pass `scrollable={false}` for a strip that must shrink-wrap its
    own box.
  - **The indicator.** `overflow-x: auto` forces the other axis off `visible`, so a horizontal
    scroller necessarily clips vertically; the underline's deliberate 1px overhang is tucked flush in
    the scrollable case so it is not shaved to 1px tall.

  On the vanilla side this is wired into the `tabs` behavior directly rather than by nesting a
  `scroll-strip` root inside the list — part lookup stops at a nested behavior boundary, so every
  `tab` would have resolved to the inner root and selection would have gone dead while the strip
  scrolled beautifully.

## 0.52.0

## 0.51.0

## 0.50.0

## 0.49.0

## 0.48.0

### Minor Changes

- 2b079ee: `marquee` — an infinitely-looping ticker, in all four layers

  The `marquee` **behavior** already shipped: registered in `silicaui-behaviors`, named in the
  `BehaviorType` union, documented in the architecture spec and the MCP catalog. There was no marquee
  **component** anywhere — no CSS, no React, no `ComponentDef` — so the handler paused an animation
  that nothing in the library defined. It could only ever do something for a consumer who hand-wrote
  their own keyframes and then dropped our marker on top. Our own landing page did exactly that,
  under a comment reading "Tailwind has no infinite-marquee utility". Neither did we.

  ### The loop distance is not `-50%`

  Every marquee recipe on the web renders the content twice and animates to `-50%`. That is correct
  only with no gap between items. With gap `G` and `R` copies the track measures `R·group + (R−1)·G`,
  so `-100%/R` lands `G/R` short of a whole cycle — the strip snaps back a fraction early, once per
  loop, forever. Small enough to look like a rendering glitch, big enough to see.

  The exact cycle is `group + G`:

  ```css
  @keyframes silica-marquee {
    to {
      transform: translateX(
        calc((-100% - var(--marquee-gap)) / var(--marquee-copies))
      );
    }
  }
  ```

  Carrying `R` as a variable instead of baking in `-50%` also turns the copy count into a knob. The
  other failure mode of a marquee is content too narrow to overflow its container: one pass runs out
  before the loop returns and the tail of each cycle is blank. That is not fixable in CSS by
  measurement, but it is fixable by repetition — hence `repeat` (2–6, and the CSS is a var-setter
  class per count so `toHtml`, which refuses inline `style` on principle, can emit it too). The
  landing-page wall needed `repeat={3}`; it had been running two copies with a blank tail.

  ### New

  - **`.marquee`** (clipping viewport) › **`.marquee-track`** (what travels) › **`.marquee-group`**
    (one copy). Colorless — it moves things, it doesn't paint them.
  - Variants: **`-vertical`**, **`-reverse`**, **`-slow`/`-normal`/`-fast`** (80s/40s/20s),
    **`-fade`**, **`-pause-on-hover`**, **`-copies-2`…`-6`**. Speed and gap are custom properties
    (`--marquee-duration`, `--marquee-gap`, `--marquee-fade`) so any value is reachable inline
    without fighting specificity.
  - **`<Marquee direction speed pauseOnHover fade repeat>`** in React.
  - A **`Marquee`** `ComponentDef`, and a palette entry in the site builder.

  ### Duplicated content is hidden twice over

  Every copy past the first is `aria-hidden` **and** `inert`. `aria-hidden` alone leaves the
  duplicate tabbable while announcing as nothing — tab into copy #2 of a logo wall and focus lands
  somewhere a screen reader insists is not there. In the node tree the extra copies are also
  id-stripped: ids are globally unique by contract, so a duplicate carrying the original's id makes a
  builder click land on whichever copy the DOM query hit first. `inert` joins `GLOBAL_ATTRS` in
  `silicaui-html` for this — it sits next to `hidden` for the same reason both are safe, in that it
  only ever removes capability and carries no URL or script surface.

  In React neither spelling of the prop survives both supported majors — React 18's types don't know
  `inert` and drop `inert={true}` as a non-boolean attribute, React 19 knows it as a boolean and
  drops `inert=""` — so it is set on the node through a ref callback instead. Server-rendered markup
  therefore carries `aria-hidden` but not `inert` until hydration.

  ### The behavior handler was pointing at the wrong element

  It set `style.animationPlayState` on the behavior root. The animation lives on the `track` part, so
  the moment a real component existed the root would never have seen it. It now toggles
  `data-sui-paused` and lets the stylesheet decide, which keeps play-state with exactly one owner and
  means the handler never has to know which descendant is animated. Pause-on-hover is CSS in both
  paths; what is left for JS is the editor-canvas freeze, plus honouring `params.pauseOnHover` for
  hand-authored markup that carries the marker without the class.

  `prefers-reduced-motion` is deliberately **not** handled in JS. The CSS stops the animation and
  hands the strip back as a plain scroller — freezing a clipped strip strands everything past the
  first viewport behind `overflow: hidden`, which for a ticker of announcements or links is worse
  than the motion was. Decorative walls opt back out with `overflow-hidden`, as the landing page
  does. That rule needs two selectors, not one: every rule that _assigns_ an animation is two classes
  deep (`.marquee-vertical .marquee-track`) and a media query adds no specificity, so a bare
  `.marquee-track` loses and the vertical variant keeps moving.

  ### Dogfooding

  `apps/site/app/globals.css` loses its entire hand-rolled marquee block — keyframes, three speed
  classes, the reduced-motion override and the edge mask — and the hero wall is three
  `<Marquee direction="up">`. The file's only remaining custom rule is `.mono`.

  Covered by 17 structural `toHtml` checks, 10 jsdom hydration checks driving the real pause flag, and
  a browser pass asserting the strip actually travels, that hover actually stops it, and that reduced
  motion actually stills it in both orientations — the vertical-specificity bug passed every
  structural assertion right up until something measured a moving pixel.

## 0.47.0

### Minor Changes

- a81f64f: `--noise` paints grain. It had never painted anything.

  The token, the builder's Effects ▸ Noise switch and the "Grain on surfaces" caption all shipped;
  no CSS read the token, so the control was decoration. It now paints a tiling SVG turbulence grain on
  the themed surface.

  **Where.** The `[data-theme]` rule — the single declaration that defines "surface" in this system, so
  one rule covers the page and every scoped island, and a Card keeps its clean opaque fill: a raised
  surface sitting ON textured paper, which is the effect grain is for.

  **How it's gated.** `background-size: calc(var(--noise, 0) * 128px)`. A zero-sized background image
  is never painted, so `--noise: 0` costs nothing — and unlike an `::after` overlay this needs no
  `position: relative` on every `[data-theme]`, which would silently re-parent any absolutely
  positioned descendant resolving against an ancestor outside the island. A theme must not move a
  consumer's layout.

  **Why the filter chain looks the way it does.** Three things were found by measuring pixels, not by
  reading specs:

  - `color-interpolation-filters='sRGB'` is load-bearing. SVG filters default to linearRGB, which
    pushed the layer's mean off mid-grey and made every hand-derived coefficient wrong. Pinned to
    sRGB the flattened layer measures mean **128.0** exactly.
  - The noise is composited onto an opaque `feFlood` **before** any `feColorMatrix`/
    `feComponentTransfer`. Those primitives operate on un-premultiplied color, and `feTurbulence`
    emits a noisy ALPHA channel — run directly on turbulence they divide RGB by a near-zero alpha and
    clamp to white. Two earlier cuts did exactly that and washed a base-200 surface **+7.7/255**
    lighter while carrying a standard deviation of **0.5** — all haze, no grain, and every
    computed-style assertion passed the whole time.
  - Contrast is stretched about 0.5 because that is the identity point of `overlay`
    (`b<0.5 → 2bs = b`, `b>=0.5 → 1-2(1-b)(1-s) = b`). Centering there is what lets grain add texture
    without moving the surface color a designer chose.

  Measured on the real board, the shipped version is **Δmean 0.11 with sd 2.99** on a light surface and
  **Δmean 0.05 with sd 1.44** on a dark one. `e2e/theme-noise.spec.ts` asserts those two numbers by
  decoding actual screenshot pixels — the computed-style assertions alongside them could not see the
  defect that was hit twice.

  Also gives the Theme panel's Effects switches an `aria-label`. They shipped with no accessible name,
  which a screen reader announces as a bare "switch".

### Patch Changes

- a81f64f: Motion is themeable, and the focus ring has both of its knobs.

  Measured by what the components actually read versus what the theme editor wrote, three tokens were
  live in CSS and reachable from nothing. `--duration` and `--ease` are read by **86 declarations
  across 38 components** — every hover, focus, open/close and checked transition in the library —
  which made snappy-vs-relaxed, a real brand axis, the single largest unthemeable surface in the
  system. `--focus-offset` left the focus control half-finished: "Focus ring" wrote `--focus-width`
  and `--disabled-opacity`, so a ring could be thickened but never moved off the control it outlines,
  which is the adjustment that makes a ring legible against a filled Button.

  All three join `SCALAR_TOKENS`, which lights them up in the builder's Theme panel and the MCP's
  `get_tokens` at once: a new **Motion** group (Speed: off/snappy/base/relaxed → `--duration`; Easing:
  standard/linear/out/spring → `--ease`) and a **Focus gap** row beside the existing width. The panel's
  Motion group is deliberately distinct from the Inspector's `Animate ▸ Speed`, which sets
  `sui-duration-*` on ONE node's entrance animation — this is the resting transition speed of every
  control on the page. `SCALAR_TOKENS` gained an exported `ScalarToken` type, since `--ease` is the
  first entry whose value isn't a number and so carries `options` instead of a `min`/`max`/`step`.

  **Fixes an accessibility hole this would otherwise have opened.** `theme.js` flattened motion for
  `prefers-reduced-motion: reduce` by setting `--duration: 0.01ms` on `:root` — which a theme island
  defeats, and not through specificity: a custom property declared on a DESCENDANT shadows the
  inherited value for that entire subtree, so a `[data-theme]` element carrying its own `--duration`
  keeps animating no matter what the `:root` rule says. Exposing a speed control would have handed
  every theme author a way to override a user's stated accessibility preference without knowing it.
  The guard now matches `:root, [data-theme]` and is `!important`, so it also beats the inline `style`
  a live editor writes on the island. `e2e/theme-motion.spec.ts` asserts a relaxed theme still
  flattens under reduced motion — and that test was confirmed to fail against the old `:root`-only
  rule before the fix landed.

## 0.46.0

## 0.45.0

### Minor Changes

- b33c93d: `stack` now peeks at any card size, and the fan is tunable

  `.stack` layers its children into a peeking deck. The nudge that produced the peek was a fixed
  `1.5rem` while the shrink that fights it — `scale()` against `place-items: center` — is
  **proportional**, pulling each edge in by `size × (1 − scale) / 2`. So the two crossed over:

  ```
  2nd card:  12px > h × 0.0375  →  h < 320px
  3rd card:  24px > h × 0.075   →  h < 320px
  ```

  Above ~320px in the peeking dimension every edge went negative and the deck rendered as a single
  card — no warning, no documented ceiling. It looked correct everywhere it was exercised because the
  only specimens were 128×192, comfortably under the ceiling; it failed the first time a card was
  given real content. Reported from sparx's pricing hero at 480×448, where the back cards sat 6px and
  12px _inside_ the front one. Below the ceiling it was not much better: at `w-48` the peek was a ~5px
  sliver, not a fanned deck.

  Both terms are now proportional. Each transform pays back its own shrink first — the `3.75%` /
  `7.5%` terms cancel it exactly — and only then translates by `--stack-peek`:

  ```css
  & > * {
    transform: translateY(calc(-7.5% - var(--stack-peek) * 2)) scale(0.85);
  }
  & > *:nth-child(2) {
    transform: translateY(calc(-3.75% - var(--stack-peek) * 1)) scale(0.925);
  }
  ```

  A percentage in a translate resolves against the element's own border box (`translateY` against
  height, `translateX` against width), so one declaration fans identically at every size, and
  `--stack-peek` is the **real, visible** peek rather than a number that has to out-run the scale.
  `-bottom` / `-start` / `-end` use the same figures — the scale is uniform.

  ### New

  - **`--stack-peek`** on `.stack`, the visible peek per step (2nd card one step, 3rd two, so the deck
    fans evenly). Defaults to `5%`. Accepts any length, so `--stack-peek: 12px` works too, and it is
    reachable as a Tailwind arbitrary property: `className="[--stack-peek:4%]"`.
  - **`stack-xs` … `stack-xl`** (2% / 3.5% / 5% / 7% / 9%), and a matching **`size`** prop on the
    React `<Stack>`. Orthogonal to direction, so `stack stack-end stack-lg` is a wide sideways fan.
    A hero deck and a notification pile want visibly different fans; neither could ask for one before.

  ### Behavior change

  A deck's fan is now a share of the card rather than a constant, so existing decks shift: at the
  128×192 the old demo used, the peek moves from 7.2px/14.4px to 6.4px/12.8px — near-identical — while
  anything larger goes from _nothing_ to a real fan. Pin the old look on a small deck with
  `stack-lg`, or set `--stack-peek` to an explicit length.

  ### Watch out when sizing a deck

  Children stretch to the deck's **width** but keep their own height, so a height class belongs on the
  card and a width class on the deck. `place-items: center` is deliberate — a block-axis stretch would
  squash a deck of `<img>`. A height on the `.stack` itself is an empty box around content-height
  cards, and since the peek is a share of the card, it also reads as a much smaller fan than asked
  for. The demo had this backwards and has been corrected.

  Covered by `examples/playground/e2e/stack-peek.spec.ts`, which measures real browser geometry at
  480×448 — the size that used to collapse. jsdom does no layout, so this class of defect is only
  catchable in a browser.

## 0.44.0

### Patch Changes

- c1ed199: Five layouts each for footers, pricing, CTAs, features, and testimonials

  The navbar and hero families were split into five distinct, uniquely-named layouts because a
  category with one entry is a single answer to a question that has several. Every other family
  still had that problem — most visibly `footer`, which had exactly **one** block, and which every
  page on earth ends in.

  **Five more families, five layouts each.** The catalog goes 26 → 44 blocks.

  | **Footer**      |                                                                                      |
  | --------------- | ------------------------------------------------------------------------------------ |
  | **Columns**     | the everyday closer: brand, blurb, social, three link columns, legal bar             |
  | **Minimal**     | one slim row for an app shell or docs site — and the only footer with a theme toggle |
  | **Newsletter**  | a working subscribe form leading two link columns                                    |
  | **Closing CTA** | a dark `data-theme` island: the last ask fused into the footer, Linear/Vercel style  |
  | **Sitemap**     | the wide one — four link columns, an office `<address>`, and a status pill           |

  | **Pricing**        |                                                                    |
  | ------------------ | ------------------------------------------------------------------ |
  | **Tiers**          | three cards, featured middle                                       |
  | **Billing Toggle** | monthly/annual behind a real `tabs` behavior, not a bespoke switch |
  | **Two Plans**      | two wide cards with room for a two-column feature list each        |
  | **Single Plan**    | one price, argued for, with the card sticky beside the copy        |
  | **Comparison**     | a real `<table>` feature matrix with `scope="col"`/`scope="row"`   |

  | **CTA**           |                                                                    |
  | ----------------- | ------------------------------------------------------------------ |
  | **Band**          | centered on a filled `primary` surface                             |
  | **Split Media**   | copy and actions beside an image                                   |
  | **Boxed Card**    | a bordered card that sits inside a page instead of interrupting it |
  | **Email Capture** | an inline subscribe form instead of a button                       |
  | **Inline Bar**    | one sentence, one button, for the foot of an article               |

  | **Features**    |                                                                                |
  | --------------- | ------------------------------------------------------------------------------ |
  | **Grid**        | the data-bound one — repeats over a host collection                            |
  | **Media Split** | one capability, told properly, beside a picture of it                          |
  | **Alternating** | three media rows that flip sides via `order-*` (source order stays copy-first) |
  | **Bento**       | an asymmetric grid where the lead feature gets the biggest cell                |
  | **Checklist**   | a dense two-column list, no cards, no media                                    |

  | **Testimonial** |                                                                                     |
  | --------------- | ----------------------------------------------------------------------------------- |
  | **Quote**       | one large centered pull-quote                                                       |
  | **Grid**        | three-up cards                                                                      |
  | **Carousel**    | long-form quotes one at a time — **the first block to use the `carousel` behavior** |
  | **Logo Wall**   | a wall of customer wordmarks with one quote pinned inside it                        |
  | **Portrait**    | a photographed customer beside their quote and the outcome it produced              |

  ### Breaking-ish for consumers

  - **The bare `Hero` and `Footer` palette rows are gone.** Both were inert CSS primitives wearing a
    block family's one-word label, which is exactly why the bare `Navbar` row was removed when that
    family shipped. The `Hero` / `Footer` / `FooterTitle` component macros are untouched in
    `@wizeworks/silicaui`, `-html`, and `-react`, and the `.hero` / `.footer` CSS is untouched too;
    only the Insert rows are gone. A host that hid them by key can drop those entries.
  - **Seven existing blocks got a major bump inside their manifest** (`footer`, `pricing_tiers`,
    `cta_band`, `feature_grid`, `feature_media`, `testimonial_quote`, `testimonials_grid`). Every
    **`key` is unchanged**, so saved documents, host starters, and the default frame are unaffected —
    but the trees are rebuilt on the family kits and the golden fixture changed accordingly.
  - **`footer` went from 2 slots to 24.** It previously exposed only `brand` and `blurb`: twelve
    links and three column headings were hard-coded past the reach of `fillSlots`, so a host could
    fill the wordmark and nothing else.

  ### Also fixed — two colour bugs the new blocks surfaced

  Both were found by screenshotting every block in both modes, and both are older
  than this change. They are fixed at the source rather than at the call site,
  because the call-site fix in each case was "repeat the role on every child",
  which just relocates the bug to the next person who recolours a section.

  - **Headings ignored the surface they sat on.** `typography.js` DECLARED
    `color: var(--color-base-content)` on `h1`–`h6` (and on `small`, `blockquote`,
    `.lead`, `.caption`), and a declared colour beats an inherited one. So a
    `<section class="bg-primary text-primary-content">` painted its heading
    base-content anyway: dark ink on a dark primary band in light mode, pale on
    pale in dark. They now use `color: inherit` — `[data-theme]` already sets
    `color: var(--color-base-content)` on the themed root, so the default is
    unchanged, a nested theme island still works, and a section that paints itself
    a role surface now names that role **once** and everything inside follows.
    Swap `bg-primary text-primary-content` for the `secondary` pair and the whole
    band moves with it; nothing inside hardcodes a role.
  - **Dark mode kept the light-mode ink over a re-pointed role.**
    `resolveThemeTokens` treated any `-content` token surviving the light→dark
    merge as authored and skipped derivation. A theme in the ordinary shape —
    `--color-primary-content` in `tokens`, only `--color-primary` overridden in
    `dark` — therefore painted white ink on the pale dark-mode primary at about
    **1.7:1**. "Authored" is now per mode: an ink authored for light survives into
    dark only while the dark bag has not re-pointed its role colour, otherwise it
    is re-derived (**7.96:1** for the case above). An authored ink whose role never
    moves is left exactly alone. The shipped presets never tripped this —
    `defineTheme` emits no `-content` at all — which is why it went unnoticed: it
    only bit a consumer's hand-written theme, and the builder harness ships one.

  `verify.mjs` now fails any block that paints a filled role surface carrying text
  without naming the matching `-content` ink on the same node, and
  `verify-theme-presets.mjs` covers the resolver contract in both directions.

  ### Also fixed

  - **`feature_grid` named an icon the builder cannot draw.** `sparkles` exists in
    `silicaui-html`'s icon set but not in the builder's baked copy, so the canvas rendered an empty
    span while published output rendered a glyph. It is now `layout`, and `verify.mjs` walks every
    block asserting each `Icon` name resolves, so the class of bug is closed rather than the instance.
  - **`hero_statement`'s palette glyph was not a real `IconName`** (`"type"`), which failed
    `tsc --noEmit` in the builder. It is now `text`.
  - **A centered pull-quote hung a rule down one side of itself.** `typography.js` gives every
    bare `<blockquote>` a `primary` inline-start bar and matching padding — right for a long
    left-aligned quote, wrong for a centered one, where the padding shifts the text off-centre.
    `testimonial_quote` v1 shipped that. Every quote in the family now states which it wants, and
    `verify.mjs` fails a `<blockquote>` that declares neither.

  ### New guardrails

  `verify.mjs` pins each family at five and adds the one invariant its members could break
  independently: a real `<footer>` landmark and shared `brand`/`copyright` slots on every footer;
  one open panel and a panel per tab on the billing toggle; `headline` + `primary` on every CTA;
  and a check that `cta_band` never puts a `btn-primary` on its own `bg-primary` surface — which is
  invisible on screen and looks completely correct in source. `docs/blocks-contract.md` gains a
  §14 "Families" section documenting the shared-slot, kit, literal-class, contiguity, and
  pinned-count rules a new variant has to follow.

## 0.43.1

### Patch Changes

- f802ac6: **Releases now happen on merge, with nothing to click.**

  No runtime change in any package — this is the release pipeline itself, and the first
  version cut by it.

  Merging a changeset to `main` used to open a "Version Packages" PR that had to be
  opened and merged by hand before a second workflow run would publish. Half this repo's
  commits and half its PRs were that ceremony, every one of them merged within seconds
  and unreviewed, and ~40% of release runs failed outright creating the PR because the
  org disables "Allow GitHub Actions to create and approve pull requests" — leaving a
  pushed branch and no PR to clean up.

  The Version PR is gone. `ci.yml` is now one graph — lint, build, verify, site, then
  release and deploy — so publishing is a `needs:`-gated job that cannot start unless CI
  is green. Previously release and deploy raced CI rather than following it, and a red
  build could reach both npm and silicaui.com.

  Two things are restored rather than added. Packages are tagged again, and a GitHub
  Release is cut for each version: when the publish step was hand-rolled to work around
  `changesets/action`, it silently dropped that action's `git push --tags` and release
  creation, so roughly forty published versions have neither. And `guard-version` now
  also rejects a `major` bump while the family is pre-1.0 at the moment the changeset is
  authored — it previously could only fire after versions were already computed, on main.

  The pipeline also stopped repeating itself: one `pnpm build` per push instead of four,
  one Next export instead of two, and the deploy ships the exact `out/` CI verified
  instead of rebuilding its own.

## 0.43.0

### Minor Changes

- f166e9e: **A color you invent now reaches every component, not just buttons.**

  Silica's core promise is that N named colors cascade through everything — invent
  `brand` and you get `btn-brand`, `badge-brand`, `alert-brand`, and the rest for
  free. That held at build time and quietly collapsed at runtime, in the one place a
  color is actually invented: the builder's theme editor.

  Two defects, both fixed here:

  1. **Only `btn-` regenerated.** Each component carried its own inline
     `for (const name of colors)` loop — 35 copies of the same shape, private to 35
     module scopes. Button alone had ever been factored out, so the builder's runtime
     cascade could re-emit exactly one family. A live `brand` painted buttons and
     silently skipped Badge, Alert, Input, Tabs and 30 others. The mappings now live
     in one declarative `color-variants.js` table that both callers — the plugin at
     build time and `customColorCss` at runtime — drive from the same generator, so a
     live color is byte-for-byte a declared one. `verify-color-reach.mjs` fails the
     build if a factory takes `colors` without registering there, so a new colored
     component can't silently drop out of the cascade.

  2. **Colors added in dark mode were invisible.** `rolesOf` scanned `theme.tokens`
     only, so a color created while the theme editor was in dark mode landed in
     `theme.dark` and never appeared — no palette tile, no Inspector swatch, no
     generated utilities — even though the token was really there and the color
     picker could still edit it. It now scans both: a role is a role regardless of
     which mode declares it.

  Every entry stays a pure var-setter (a color class assigns `--<c>-*` and paints
  nothing), so color still composes with style and size classes without specificity
  fights. A snapshot diff of the generated CSS confirmed the refactor is
  byte-identical for the shipped colors — this adds reach, it does not restyle
  anything.

  The MCP catalog picks up the same table, so `list_classes` / `get_component` now
  report the full color-variant set per component.

## 0.42.0

## 0.41.0

## 0.40.0

## 0.39.0

## 0.38.0

## 0.37.0

## 0.36.0

### Patch Changes

- 5d01dd4: Close the open host-seam asks: responsive authoring, per-page layouts, conditional
  visibility, op inversion — and fix two house-rule breaches in the shipped blocks.

  **Per-breakpoint authoring.** `Editor.setClassToken(id, group, value, prefix)` sets one
  member of a class group at one container breakpoint without disturbing the others;
  `classTokenAt` / `classTokenBreakpoints` read it back with the mobile-first cascade
  resolved, so a control can show a value as inherited rather than set. The Inspector
  gains a breakpoint selector (base / tablet / desktop) that follows the device toggle.
  Writing a container variant now also guarantees a container context exists
  (`Editor.ensureContainer`), on the tree root — where the query measures the page, the
  width the device toggle actually sets.

  **Viewport variants are rejected by default** in live documents
  (`EditorOptions.viewportVariants`, `BuilderHost.viewportVariants`) — a policy a host
  can lift, deliberately NOT part of the un-liftable security floor. `lintTree` reports
  container variants with no container ancestor, the check a `ClassValidator` can't do
  because it sees the string and not the tree.

  **Per-page layouts.** `Page.frameId` picks the site default (absent), no frame at all
  (`null` — the landing page that was previously unrepresentable), or a named frame from
  the new `Site.frames`. `frameFor` / `frameDiagnostic` resolve it; a dangling id renders
  bare and reports, rather than silently restoring the default header.

  **Conditional visibility.** A new `{ kind: "visible"; ref; negate? }` data binding drops
  a node and its subtree without consuming the node's content slot. Scope-aware (works
  per item inside a collection), and an unknown ref KEEPS the node — a resolver typo must
  never silently delete a section. Wired through both the site and email resolvers and
  Inspectors.

  **Op inversion.** `Editor.inverseOf(ops, before)` returns the ops that undo a batch, so
  a host driving undo through `setHistoryDelegate` no longer has to re-derive them. This
  closes the two that were impossible from outside: a `symbol.set` that creates (its
  inverse needs a detach cascade of engine-minted ids — also available on its own via
  `Editor.planSymbolDelete`) and `node.setText` over rich children, which now inverts into
  the new `node.setChildren` op instead of flattening irrecoverably.

  **Contrast-derived foreground ink.** `-content` tokens are now chosen by MEASURED
  contrast (`deriveContent`, `resolveThemeTokens`, `contrastWarnings` in
  @wizeworks/silicaui-html) rather than an OKLCH lightness threshold, which picked white on
  seven role colors across the four shipped presets where black would have passed WCAG AA.
  The CSS last-resort threshold moves 0.68 → 0.57 for colors no build step can see, and
  the plugin's own `error-content` is fixed (4.26:1 → 4.66:1).

  **Also:** `Editor.batch()` for one-undo-step multi-node edits (site + email);
  `Builder` `initialMode` / `onModeChange`; keyboard arrows to navigate and reorder,
  select-parent on Escape, `Cmd+X`, `Cmd+G`; `srcset`/`sizes` emission on Image plus a
  quantized focal point; `resolveTree` now resolves a node's children after an
  attr-targeted fill (a bound card could not previously contain anything bound).

  **Blocks:** dropped the `eyebrow` part from "Content — prose section" and "Feature —
  media split", and swept faded `/opacity` ink out of all shipped blocks. Both are now
  enforced by the block linter (`no-eyebrow`, `no-faded-ink`), which runs at module load.

## 0.35.0

## 0.34.2

## 0.34.1

## 0.34.0

## 0.33.0

## 0.32.1

## 0.32.0

## 0.31.0

### Minor Changes

- bb098bc: Type scale to `text-10xl`, a fluid display ramp, and a consumable canvas vocabulary

  - **Type scale reaches `text-10xl`** and is now declared in one place (`@wizeworks/silicaui/type-scale`), consumed by the plugin and the MCP catalog generator so the documented ladder can't drift. `text-8xl`/`9xl` are now owned explicitly (previously present only via Tailwind's defaults).
  - **`display-1` / `display-2` / `display-3`** — an oversized hero ramp above the headings — and they are **fluid** (`clamp()` + container units), so they scale with their container instead of overflowing narrow screens. React: `<Display visualLevel={1|2|3}>` and `<Heading visualLevel="display-1">`. Bare `.display` equals `.display-3`.
  - **`@wizeworks/silicaui-builder/vocab`** exposes the canvas's utility-class vocabulary as consumable data — `CANVAS_UTILITY_CLASSES` (flat safelist), `CANVAS_VOCAB_GROUPS`, and `CONTAINER_BREAKPOINTS` — so a consumer's Tailwind safelist can be generated from silicaui's source of truth instead of hand-copied. The Inspector imports the same source, so the two can't drift.
  - The Inspector now **surfaces classes with no backing CSS** on the raw class field (and via a deduped console warning) instead of rendering them silently as no-ops.
  - The **MCP catalog now documents the type scale**: `tokens.json` gains `typography.scale` (every step with px), and `classes.json` gains a `type-scale` group (`text-xs` … `text-10xl`).

## 0.30.0

### Minor Changes

- fa40d33: **Text you're meant to read now uses real ink (RULE #3).**

  Faded ink had spread to 35 places it didn't belong. Each instance looked
  defensible on its own, which is exactly how it accumulated — it compiles, it
  renders, and it makes a screenshot look tidier. In aggregate it was draining
  the signal out of the one thing de-emphasis exists for.

  The worst of it:

  - `.lead` — the **lead paragraph**, the most prominent body copy on a page —
    was rendered at 82%.
  - `.accordion-content` and `.collapsible-content`, which are the entire reason
    those components exist, were at 80%.
  - Every `-description` (`dialog`, `popover`, `drawer`, `field`, `empty-state`)
    sat between 65% and 75%.
  - Data a user reads to make a decision — `meter-value`, `slider-value`,
    `color-picker-value-hex`, `timestamp`, `stat-title`/`-desc`,
    `data-table-pagination` — was faded.
  - Empty-state messages (`combobox-empty`, `data-table-empty`) — the only text
    on screen at that moment — were the faintest thing on it.

  Faded ink is retained where it's genuinely _not_ meant to be read: disabled
  controls, placeholders, the calendar's other-month days, transient
  enter/exit animation states, icons and glyphs, structural punctuation (a date
  field's `/`, a range separator), and the mockup browser's deliberately fake URL
  bar.

  Selection state was **not** treated as a reason to fade. `tabs-tab` and
  `outline-link` already mark the active item with a real accent color, so the
  fade on inactive items was redundant on top of a distinction that was already
  doing the work correctly — which is what RULE #3 prescribes: hierarchy from
  scale, weight, and color, not from fading text out.

  Guarded by `packages/silicaui/scripts/verify-readable-ink.mjs`, which fails the
  build on a muted `--color-base-content` ink outside the reviewed allowlist. The
  probe earned its keep immediately: it caught two instances the initial sweep
  missed, because it parses a selector-assignment form the sweep didn't. Verified
  visually in a browser, light and dark, not just as compiled CSS.

- a90b819: First-five-minutes hardening pass — four defects that shipped to npm and one
  latent projection bug, all in the surface a new adopter hits before anything
  else.

  **`<Checkbox>Run tests</Checkbox>` no longer crashes the page.** `Checkbox`,
  `Radio`, and `Toggle` now accept `children` as a caption, wrapping the control
  in a `<label>` so the text is a real click target. Previously the types
  permitted `children` (inherited from `React.InputHTMLAttributes`) while React
  threw _"input is a void element tag and must neither have `children`"_ at
  runtime — a type-checks-clean white screen. Passing no children is unchanged,
  so pairing with your own `<label htmlFor>` still works exactly as before.

  **The four components where a caption is meaningless now reject `children` at
  the type level** — `Input`, `FileInput`, `PasswordInput`, `SearchInput`. The
  last two were the sneakiest: their root JSX is a `<div>`, so the mistake looked
  safe while `{...rest}` landed the `children` on the inner `<input>` anyway.

  **Five packages were missing their `'use client'` directive.**
  `@wizeworks/silicaui-charts`, `-table`, `-editor`, `-dnd`, and `-panels` all use
  hooks but shipped without the directive, so importing any of them from a
  Next.js App Router page threw. The prepend logic is now one shared build helper
  instead of being re-derived per package, and a new `verify:packaging` CI step
  asserts the directive is present in every client bundle — and absent from
  `silicaui-react/server`, whose entire purpose is being server-safe.

  **`peerDependenciesMeta` no longer dangles.** `@wizeworks/silicaui-react`
  declared `@wizeworks/silicaui` as an optional peer with no matching
  `peerDependencies` entry, which npm and pnpm both accept silently — so the
  intended "you're missing the CSS package" warning never fired. The same CI step
  now catches this class of no-op.

  **`CheckboxOption` / `RadioOption` rendered an unstyled native control in
  static output.** The expansion routed the node's class to the wrapping
  `<label>`, leaving the actual `<input>` with no `.checkbox` / `.radio` class at
  all. The control class now stays on the input, and `Checkbox` / `Radio` /
  `Toggle` in `silicaui-html` gained the same optional caption as their React
  counterparts — so both layers now emit byte-identical markup for identical
  authoring. `Toggle` also picked up the `role="switch"` that React already had.

  **New `.label-control` class** for a label that wraps its own control: the whole
  row is the click target, and the caption gets real ink rather than the muted
  field-caption color `.label` uses, since it's text meant to be read.

  ### Documentation

  The `@source` directive is now documented in both READMEs. Tailwind v4 never
  scans `node_modules`, so without it the plain utilities used inside
  `silicaui-react` never compile — producing a _partial_ break (buttons and cards
  look right; dialog footers don't align, `Lightbox` has no size, `soft`/`glass`
  sit inert) that reads like a library bug rather than a one-line config gap.
  This affected every consumer, not just monorepos.

- a90b819: Three defects that produced no error — the page rendered, and was wrong.

  **`Alert` with `dismissible` now works outside React.** The React layer had
  `dismissible`/`onDismiss`, `silicaui-behaviors` shipped a working `dismiss`
  handler, and the `.alert-close` CSS existed — but the `silicaui-html` macro
  emitted a bare `<div role="alert">`, so a static or Sparx-rendered page got no
  close button at all. The macro now emits the button, the inlined close icon,
  and the `data-sui-behavior="dismiss"` marker. Verified across the whole chain
  (schema → `toHtml` → `hydrate` → click → removed) rather than by asserting the
  markup, since a structural check alone would have passed before the fix too.

  **`Swap` and `Stat` sized their icons.** Neither declared `width`/`height` for
  its `svg`, violating the project's own rule. This is the worst failure mode
  available: an unsized inline `<svg>` has no intrinsic size, so it can render
  correctly in Playwright's Chromium and collapse or balloon in a real browser —
  invisible to CI, including screenshots. `Swap` is entirely an icon component,
  and `stat-figure` defines an implicit grid column, so its glyph shifts the whole
  component's layout rather than just itself. A new `verify:icon-sizing` probe
  asserts every icon slot declares both dimensions.

  **A theme color that isn't registered with the plugin now says so.** Adding a
  color takes two steps, and doing only the first produces the most confusing
  possible result: `bg-brand` and `text-brand` work (Tailwind emits those), while
  `btn-brand`, `badge-brand`, and `alert-brand` silently render in the default
  color. Every instinct says the color is broken; it isn't, only the registration
  is missing. The plugin now detects this at build time and prints the exact
  fix line, ready to paste:

  ```
  [silicaui] Theme color brand is declared in @theme but not registered with the plugin.
    Fix: @plugin "@wizeworks/silicaui" { colors: primary, …, brand; }
  ```

  Best-effort by design: the plugin runs at its own position in the stylesheet, so
  this only sees `@theme` blocks declared _before_ the `@plugin` line. Colors
  registered through Silica's own `@plugin "@wizeworks/silicaui/theme"` block
  correctly stay silent — that path registers them by construction.

  ### CI

  Six packages shipped verify suites that **CI never ran**, so a regression any of
  them was written to catch could still reach `main`. A root `pnpm verify` now
  runs all of them plus the byte-identical HTML golden, and CI runs it.

- a90b819: **Every sized component now ships the full `xs`–`xl` scale.**

  Ten of twenty-nine sized components shipped a partial scale, so the same prop
  worked on one component and did nothing on the next:

  | Component      | Shipped             | Added               |
  | -------------- | ------------------- | ------------------- |
  | `EmptyState`   | `sm`                | `xs` `md` `lg` `xl` |
  | `FileInput`    | `sm` `lg`           | `xs` `md` `xl`      |
  | `MultiSelect`  | `sm` `lg`           | `xs` `md` `xl`      |
  | `TagInput`     | `sm` `lg`           | `xs` `md` `xl`      |
  | `Slider`       | `sm` `lg`           | `xs` `md` `xl`      |
  | `SegmentField` | `sm` `lg`           | `xs` `md` `xl`      |
  | `Toolbar`      | `sm` `lg`           | `xs` `md` `xl`      |
  | `ToggleGroup`  | `xs` `sm` `lg`      | `md` `xl`           |
  | `Prose`        | `sm` `lg` `xl`      | `xs` `md`           |
  | `Pagination`   | `xs` `sm` `md` `lg` | `xl`                |
  | `Meter`        | `xs` `sm` `lg` `xl` | `md`                |

  Nothing errored when a size was missing — `size="xs"` just rendered at the
  default, which reads as "the prop was ignored". The only way to learn which
  sizes a component actually supported was to read its CSS, per component. For a
  developer that's a papercut; for an agent generating code it's a silent
  correctness failure.

  The TypeScript unions were _honest_ about this (`ToolbarSize = "sm" | "md" |
"lg"`), which is why typecheck never flagged it — the types faithfully
  described an inconsistent system. They're now all `SilicaSize`, because the CSS
  backs it. `EmptyState`'s wrapper also hard-coded `size === "sm"`, so it would
  have ignored the new classes even once they existed.

  Each component was extended along its **own** ladder rather than a generic one:
  field-height components follow the `×6/8/10/12/14` `--size-field` ramp that
  `Input` establishes, while `Meter` (track height), `Slider` (rail/thumb),
  `Prose` (font/line-height), `Pagination` (cell size) and `ToggleGroup` (item
  height, which is offset because the item sits inside track padding) keep their
  existing proportions.

  `-md` is now declared explicitly everywhere rather than left implicit in the
  base rule. React wrappers may still omit it, but the class-first layers —
  vanilla markup and `silicaui-html` — author `class="foo foo-md"` by hand, and
  that has to resolve.

  Guarded by `packages/silicaui/scripts/verify-size-scale.mjs`, which fails the
  build if any component ships a partial scale, and verified against real
  compiled CSS from the playground rather than only the plugin's JS output.

## 0.29.0

### Minor Changes

- 8e7bd27: Soften the resting border on colored field controls

  A color class on a field-tier control (`.input-*`, `.select-*`, `.textarea-*`,
  `.pin-input-cell-*`, `.checkbox-*`, `.radio-*`, `.multi-select-*`,
  `.tag-input-*`, `.segment-field-*`) now paints a softened tint of that color at
  rest and the solid color on focus. Previously a colored control's border was
  identical at rest and on focus, so the border carried no state information —
  only the focus ring changed. This restores rest → focus as a visible
  transition, matching what the neutral (uncolored) default already did.

  `.multi-select`, `.tag-input` and `.segment-field` previously hardcoded a
  neutral resting border, so a color class on them showed no color at all until
  focus; they now follow the same two-lever model as the rest of the tier.

  Each color class now sets two levers rather than one: `--input-accent` (focus
  ring + focused border, unchanged) and the new `--input-border` (resting
  border), and likewise for the other controls — note the property stem doesn't
  always track the class name (`.tag-input` drives `--tag-*`). The resting tint is
  `color-mix(in oklab, <color> var(--field-border-tint, 45%), var(--color-base-100))`.

  Set `--field-border-tint` to tune how strong the resting tint is — lower is
  quieter. Because it mixes toward the surface color, the same ratio gives the
  same perceptual separation in both light and dark themes.

  Validation status is deliberately unaffected: `.field` and `.validator` drive
  status through the accent alone and reset the border lever, so `[data-invalid]`,
  `[data-status="error"|"warning"|"success"]`, and `:user-invalid`/`:user-valid`
  keep the solid border that makes them legible as a status — including on a
  control that also carries a decorative color class.

## 0.28.0

### Minor Changes

- 273c7f8: Give the system a coherent z-scale, and one shared field-affordance geometry.

  **z-scale.** Every globally-stacked surface now reads a token instead of a
  locally-chosen literal: `--z-drawer` (40), `--z-dialog` (50), `--z-lightbox`
  (60), `--z-popover` (70), `--z-tooltip` (80), `--z-toast` (90). The ordering rule
  is that a transient surface outranks anything it can be opened from.

  This fixes a real bug: every popover-class surface (`.dropdown`, `.popover`,
  `.select-popup`, `.navigation-menu`, `.preview-card`, the calendar popup) sat at
  `z-index: 50` while `.dialog` sat at `51`, so **any picker opened inside a modal
  rendered underneath it**. No component prop could fix it — a child can't
  out-stack its own parent's level — so apps were patching it in global CSS.

  Note the changed defaults if you have hand-tuned z-indexes against the old
  values: popovers moved `50 → 70`, tooltips `50 → 80`, and toasts `9999 → 90`.
  Each token is overridable, so `:root { --z-toast: 9999 }` restores the old top.

  **Field affordances.** The native `<select>` caret, the listbox trigger's
  chevron, and the Combobox / MultiSelect clear + open buttons were three
  independent implementations that had drifted apart — a solid gradient wedge at
  one trailing inset, a stroked SVG chevron at another, a third inside a round
  button at a third — so a Select and a Combobox stacked in one form showed
  visibly different marks at visibly different positions. They now derive from a
  single contract (`lib/field-affordance.js`): same mark, same ink, same trailing
  inset, same rotation-on-open.

  The most visible change is the native `<select>`, which now draws a **stroked**
  chevron matching the SVG one rather than a solid wedge. It's still painted with
  gradients — a `<select>` can carry neither a child nor a reliable
  pseudo-element, and an SVG data-URI can't resolve a CSS var — so the mark still
  follows the theme.

## 0.27.0

### Minor Changes

- 4d96f1c: ToggleGroup gains `size` and `color` props

  The CSS already carried a size vocabulary (`toggle-group-xs|sm|lg`, `md` default)
  and a colored active pill, but the React wrapper exposed neither — you had to hand-write
  the class. It now takes `size` (`xs | sm | md | lg`) and `color`, matching Button's prop shape.

  The colored pill is also no longer limited to three hard-coded roles: `toggleGroup()` now
  takes the plugin's `colors` list and emits a class per registered color, so any custom color
  works. Colors apply orthogonally — the color class only sets `--toggle-group-pill-*`, which
  the base `[data-pressed]` rule reads.

## 0.26.0

## 0.25.1

## 0.25.0

## 0.24.0

### Minor Changes

- 065d97b: Data-resolution honesty + a logo-capable brand mark + canvas binding resolution — three orthogonal fixes closing the gap between what the data layer promised and what it did. Design authority: `docs/data-resolution-and-brand-mark.md`.

  - **Resolution honesty (`@wizeworks/silicaui-html`)** — `ResolveHost`'s hooks now return `Resolved | undefined` (and `readonly unknown[] | undefined`), where a bare `undefined` means **"I don't know this ref"** and `{ value: undefined }` keeps its old meaning, **"I know it and it's empty"**. Those were previously the same value, so the walk _couldn't_ tell them apart and blanked the node either way. An unknown ref now **keeps the node's authored content** (marker included, so a re-resolve or a downstream runtime still sees the bind), never drops it, and reports a structured `ResolveDiagnostic` via the new optional `ResolveHost.onDiagnostic`. `omitWhenEmpty` deliberately does **not** apply to an unknown ref — "legitimately empty, render nothing" is a claim only a host that knows the ref can make. The core stays pure: no `console`, no `NODE_ENV` sniffing — loudness is the consumer's call. Widening the return type is source-compatible: an existing host's narrower return still typechecks and behaves exactly as before.

  - **Canvas resolution (`@wizeworks/silicaui-builder`)** — the canvas resolves bindings through the same `resolveTree` primitive `toHtml` uses, via a new `ResolveOptions.editing`. `editing` is a **destruction policy, not a second resolver**: same walker, same hooks, same refs, diverging only where production's answer is "show nothing" — which an editor can't render, because a dropped node can't be selected, inspected, or un-bound. So `visible:false` (and `omitWhenEmpty` at zero items) render **ghosted** and report `code: "hidden"`; unknown refs render their authored content wearing a warning outline plus a `data-sui-unresolved` hook. A **Data on/off toggle** (default on, shown only when the host resolves anything) flips back to the authored placeholder — which is what ships when data is absent, so it must stay visible and editable. Text showing **resolved** data is no longer `contentEditable` (committing it would overwrite the authored placeholder with host data); an unknown ref still shows authored text, so it stays editable. v1 resolves `value`/`html` binds only — a collection keeps its authored template unexpanded _and unresolved_, because cloning children clones their ids (which selection and React keys depend on), and resolving a nested field with no item in scope would blank the very placeholder being laid out.

  - **Brand mark (`@wizeworks/silicaui`, `@wizeworks/silicaui-react`, `@wizeworks/silicaui-html`)** — `Wordmark` can hold a logo. It was a text-only atom while its own CSS and React wrapper both already assumed a mark, so "put the logo in the wordmark" was impossible by construction. It's now a container with `src`/`alt`/`href` props (nesting an `Image`/`Icon` child remains the richer path and wins when present; `href` lowers the mark to an `<a>`, same sugar as `Button`). `alt` defaults to `""` — decorative, since the name renders beside it. The CSS mark rule generalizes from `& svg { width: 1.15em }` to `& :is(svg, img)` height-locked with **width auto**, so a non-square logo is no longer squashed to a square (square marks are unaffected). **Text-only Wordmark markup is byte-identical to before.**

  - **`ComponentDef.primary` (`@wizeworks/silicaui-html`)** — a component now declares which prop a bare `value` bind fills. This replaces `resolve.ts`'s hardcoded `Image`/`Avatar` name-list and its `"src" in props` sniff outright: the name-list meant every new bindable component needed a resolver edit, and the sniff was about to write a bound site **name** into a Wordmark's **logo URL**. `Image`/`Avatar` declare `primary: "src"`; `Wordmark` declares `primary: "text"`. Absent a declaration the old `label` → `text` fallback applies. Same coupling `ComponentDef.container` was introduced to kill.

  - **Host adapters extend, never re-declare** — `BuilderHost` and `EmailBuilderHost` both carried duplicate copies of the resolver hooks, so the widened signature didn't propagate and both Inspectors read `.value` off a possibly-`undefined` with the compiler silent. They now `extends ResolveHost` / `EmailResolveHost`. The builder's React entry also exports the `Editor` type (what `useEditor()` returns — a host couldn't name it), and `Canvas.isEmptyContainer` now asks a component's **expansion** rather than its authored children, so a prop-populated container is no longer painted over with an "empty — drop something here" placeholder.

## 0.23.0

## 0.22.0

## 0.21.0

## 0.20.0

### Minor Changes

- d0a6ca6: `Field` and `FieldStatus` now support a `floating` prop that takes the status panel out of flow (`position: absolute`, anchored under the field) so it never pushes sibling fields up or down as it appears, changes, or disappears — it overlays whatever's below instead. Off by default.

## 0.19.0

### Minor Changes

- 3893c74: Toast now supports a clickable action button. `useToast().add()` accepts `actionProps` (forwarded to Base UI's `Toast.Action`, rendered as a `<button>`) — commonly paired with `timeout: 0` so the toast doesn't auto-dismiss before the user can act: `toast.add({ title: "New version available", actionProps: { children: "Refresh", onClick: () => location.reload() }, timeout: 0 })`. Adds a `.toast-action` style (an outlined pill reading `currentColor`/`--toast-fg`, so it stays legible across every `data-type` and in dark mode) positioned between the toast content and the close button.

## 0.18.0

## 0.17.0

## 0.16.0

## 0.15.0

## 0.14.0

## 0.13.0

## 0.12.0

## 0.11.0

### Minor Changes

- 970bb4b: Add assignable element animations: `sui-animate-*` (on load), `sui-reveal-*` (on scroll), and `sui-hover-*` presets in `silicaui`, plus `sui-duration-*`/`sui-delay-*` modifiers — all reduced-motion aware. `silicaui-behaviors` gains a `reveal` handler (IntersectionObserver-driven, mirrors `counter`) for the scroll trigger, matched by a new `reveal` `BehaviorType` in `silicaui-html`. The site builder's Inspector (`silicaui-builder`) gets a new Animate section (Trigger/Preset/Speed/Delay) for assigning these to any element; the edit canvas shows the final state while editing, and scroll-triggered reveals actually play in Preview and the published site.

  `silicaui-mcp`'s catalog is regenerated to include the new classes and behavior. Along the way, fixed a latent bug in its generator-arg detection that silently produced wrong class names for any `(prefix)`-only component (`card`, `skeleton`, and now `animations`).

## 0.10.1

## 0.10.0

## 0.9.0

### Minor Changes

- e8bd507: Toolbar: add `size` ("sm"/"md"/"lg"), `variant` ("muted"), `dividers` ("top"/"bottom"/"both"), and a `ToolbarCenter` region for start/center/end layouts (e.g. centered tabs with actions on either side).

  Email builder: add a Navigator (layers) panel to the left rail, mirroring the site builder's tree view; text blocks gain a `fontWeight` control and the color palette now exposes the full set of semantic roles (secondary/accent/neutral/info/success/warning/error), not just primary/base.

## 0.8.0

## 0.7.0

## 0.6.0

## 0.5.2

## 0.5.1

### Patch Changes

- `ChatMessage` (the convenience wrapper, not the raw `Chat`/`ChatHeader`/`ChatFooter` primitives) now renders name/time _after_ the bubble instead of before it, matching a modern messaging-app read where the message is the point and the timestamp is a quiet trailing detail. The avatar's alignment flips from bottom- to top-anchored (`.chat-image` `align-self: start`) so it lines up with whatever's first in the group — the bubble in `ChatMessage`'s new order, or a `ChatHeader` name/time row for anyone composing the primitives directly (e.g. a Slack-style header-above layout) — instead of hanging toward a short trailing metadata line.

## 0.5.0

### Minor Changes

- Fix several layout/visibility bugs found while auditing the playground, and add a proper chat typing indicator:

  - **Alert/Toast**: top-align the leading icon and trailing actions/close button (`align-items: flex-start`) instead of centering them against the whole (often multi-line) row. `.alert-close`/`.alert-actions`/`.toast-close` now claim their own trailing space via `margin-inline-start: auto` instead of relying on a sibling `AlertContent` to flex-grow — a dismissible one-liner Alert (bare children, no `AlertContent`) previously left the `×` sitting right next to the text instead of at the row's end.
  - **Collapsible**: new `CollapsibleTrigger` `variant="icon"` — a compact circular disclosure control (sized like `AlertClose`) for placing a second trigger in its own layout slot (e.g. an Alert's trailing actions) while a `variant="default"` trigger elsewhere carries the visible label; both share one `Collapsible`'s open state via context.
  - **Collapse**: renamed its CSS class from `.collapse` to `.details` everywhere (CSS, React, the `-html` macro, the prefix-recognition table, the builder's palette). Tailwind v4 ships a built-in `.collapse { visibility: collapse }` utility (for table row/column collapsing) that silently won over the component's own rule of the same name, making every `Collapse` invisible while it still occupied layout space. The public React names (`Collapse`/`CollapseTitle`/`CollapseContent`) are unchanged.
  - **Carousel**: `className` now applies to both the outer positioning root and the inner scroll strip, not just the strip. Previously a width-constraining class (e.g. `max-w-lg`) shrank the visible strip while the prev/next controls — absolutely positioned against the _root_ — stayed anchored to the full, unconstrained parent width.
  - **MockupPhone**: no component change; documented that content should fill the display (`w-full h-full`), not a fixed size smaller than it.
  - **Chat**: `.chat-layout-messages` now bottom-anchors (`justify-content: flex-end`) so a short conversation sits against the composer instead of pinned to the top with a dead gap below it. Added `ChatTypingIndicator` — three animated dots inside a real `.chat-bubble` (matching avatar/placement of a normal message) — replacing the old plain-text "is typing…" convention.

## 0.4.0
