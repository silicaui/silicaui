# @wizeworks/silicaui-behaviors

## 0.62.0

## 0.61.0

## 0.60.3

## 0.60.2

## 0.60.1

## 0.60.0

## 0.59.3

## 0.59.2

## 0.59.1

## 0.59.0

## 0.58.2

## 0.58.1

## 0.58.0

## 0.57.0

### Patch Changes

- 9accc71: The "you named the wrong package" guards only fired on the one line nobody writes

  Name the wrong package in `@plugin` and Tailwind used to die inside its own
  minified code with `b is not a function` — no package, no cause, no fix. Each
  non-plugin package got a guard: a default export that throws a real sentence with
  the real remedy.

  Driven to an actual Vite + Tailwind build for the first time, **none of the three
  fired.** Tailwind's resolver:

  ```js
  if (!options) return { plugins: [plugin] };
  if ("__isOptionsFunction" in plugin) return { plugins: [plugin(options)] };
  throw new Error(`The plugin "${path}" does not accept options`);
  ```

  A plain exported function has no `__isOptionsFunction`, so it lands on the third
  branch and is **never invoked**. The guard's sentence was unreachable.

  And that branch is the one everybody hits. The options form is what the docs
  write, what every starter writes, and what the guard's own suggested fix tells
  you to write:

  ```css
  @plugin "@wizeworks/silicaui" {
    colors: primary, secondary, accent, neutral, info, success, warning, error;
  }
  ```

  So a guard built to replace an unhelpful message was, on the common path,
  replaced by one: Tailwind's generic `The plugin "@wizeworks/silicaui-html" does
not accept options` — which names the package and still gives no cause and no
  fix.

  The fix is one property, and deliberately not an import:

  ```ts
  notATailwindPlugin.__isOptionsFunction = true as const;
  ```

  **None of these three packages takes a dependency on Tailwind to carry it**,
  which is the whole reason they are separate packages.

  Confirmed both ways round. Through the real build, the wrong package name now
  produces the guard's own sentence with either call shape, while the correct
  package still builds. And against the published `dist` each package actually
  ships, all three are marked as options-taking and refuse with a message that
  names themselves and gives the fix — while `@wizeworks/silicaui` itself, the
  control, is marked and does **not** refuse, because it is the plugin.

  A probe now guards it — `scripts/verify-plugin-guards.mjs`, in the root `verify`
  chain — and it was shown able to fail before it was trusted: strip the marker from
  a built package and it exits 1 naming the package and the fix. Nothing about the
  source looked wrong for as long as this was broken, which is exactly why a comment
  would not have been enough.

  Found only because the run that shipped the guards recorded "not checked"
  instead of "fixed". Both were present in their built output; the gap was between
  _present_ and _reached_.

## 0.56.0

### Patch Changes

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

### Patch Changes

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

## 0.46.0

## 0.45.0

## 0.44.0

## 0.43.1

## 0.43.0

## 0.42.0

## 0.41.0

## 0.40.0

## 0.39.0

## 0.38.0

## 0.37.0

## 0.36.0

## 0.35.0

## 0.34.2

## 0.34.1

## 0.34.0

## 0.33.0

## 0.32.1

## 0.32.0

## 0.31.0

## 0.30.0

### Minor Changes

- 26b341e: **The Chat family and `Filter` are now authorable outside React.**

  Thirteen Chat components landed as one unit — `Chat`, `ChatImage`, `ChatHeader`,
  `ChatFooter`, `ChatBubble`, `ChatLayout`, `ChatLayoutMessages`,
  `ChatMessageMetadata`, `ChatMessage`, `ChatSystemMessage`,
  `ChatTypingIndicator`, `ChatToolCalls`, `ChatComposer`. Shipping half a family
  is worse than shipping none: a consumer who finds `Chat` but no `ChatComposer`
  hand-rolls the missing half in markup that then drifts from the React layer,
  which is the exact failure the component registry exists to prevent.

  Two of those reuse existing behavior rather than inventing new vocabulary:

  - `ChatToolCalls` is structurally a collapsible, so it emits the existing
    `disclosure` behavior and the Collapsible part classes the CSS already
    targets.
  - `ChatComposer` lowers to a real `<form>` with the existing `form` behavior,
    so a static page can actually send. React adds autoresize and Enter-to-send
    on top; without them it degrades to a normal textarea and submit button
    rather than to something broken.

  **`Filter` turned out not to need a new behavior at all.** It was on the "needs
  a behavior handler" list, but checking it against the existing vocabulary first
  showed it _is_ `toggle-group`: same single-select press semantics, same roving
  focus, same `aria-pressed` buttons. The only delta was the reset control, which
  is now an optional `close` part on that handler — the "one type, optional parts"
  pattern, not a fork. Part names are scoped per behavior root, so `close` here
  can't collide with a modal's. A plain toggle group with no reset is unaffected,
  which is checked explicitly.

  Every new interactive path is verified by driving it in jsdom — clicking the
  tool-call disclosure open and shut, pressing chips, clearing them with the
  reset, and confirming the reset hides itself when nothing is selected — not by
  asserting a marker is present. All of it is locked in the byte-identical HTML
  golden.

  Also removes three `opacity-60` instances from the React layer (one live, two
  in doc examples that were teaching the pattern) — the same RULE #3 defect the
  CSS pass fixed, in a place a stylesheet sweep couldn't see.

  Still deliberately absent from `-html`, each because it needs a genuinely new
  `BehaviorType` rather than because it was overlooked: `Countdown` (a live clock;
  the existing `counter` is a one-shot 0→target tween on scroll-in), `TagInput`
  (text entry that emits removable tokens), and `PowerSearch` (faceted multi-term
  query building, which `combobox` doesn't model).

- 90de1e2: **The OKLCH ColorPicker now works outside React** — the real editor, not a
  stand-in.

  The obvious shortcut was to lower to `<input type="color">`: it works without
  JS, posts a value, and is fully accessible. It was rejected because it is a
  **different control** — a native sRGB swatch dialog, not an OKLCH L/C/H editor.
  Silica's entire token system is OKLCH, and a picker that can't express chroma
  past the sRGB gamut isn't the same tool. Shipping it under this component's name
  would have misdescribed what a consumer gets.

  So the picker is real: three `role="slider"` tracks with live OKLCH ramps,
  pointer drag with capture, full keyboard support (arrows / PageUp+Down / Home /
  End) at **exactly** React's step sizes, a hex field that round-trips, and a
  hidden input carrying the value for an ordinary form post.

  ### Two constraints shaped it

  **No inline styles in static output.** `verify-csp` forbids `style` attributes,
  but the track gradients are dynamic OKLCH ramps that depend on the current
  color. So the macro emits structure only and the handler paints on hydrate —
  following the precedent already set by `carousel` and `form`. An unhydrated page
  renders the picker unpainted, which is correct degradation for an editor that
  cannot function without JS, and the hidden input still carries the value.

  **The math is duplicated, deliberately.** `silicaui-behaviors` is a
  zero-dependency runtime; importing the React package to share `oklch.ts` would
  pull React into every vanilla page that hydrates a picker. The same reasoning
  already keeps `BehaviorType` duplicated across the two packages.

  Duplicated _math_ is a sharper risk than a duplicated string union, though: a
  drifted union fails loudly the first time a marker doesn't match, while drifted
  math keeps running and just returns slightly different colors — React and a
  static page would report different hex for the same OKLCH input. So
  `verify-oklch-parity.mjs` runs both implementations over ~1,070 cases and fails
  on any difference.

  That probe caught a hole in itself during negative testing: it originally
  compared only functions, so a deliberately corrupted `MAX_CHROMA` still reported
  "agree exactly" — the sweep bounded itself by the _other_ copy's constant and
  never exercised the drift. Exported constants are now compared too, and both
  drift kinds are verified to fail.

  Verified in a real browser as well as jsdom: dragging the hue track updates the
  swatch, the hex readout, the form value, **and re-renders the L and C ramps for
  the new hue** — the behavior that keeps the picker legible while editing, and
  the one thing jsdom cannot check, since it has no layout for
  `getBoundingClientRect`.

- 6e1edd6: **`Countdown` works outside React**, via a new `countdown` behavior.

  Reuse was checked first and rejected on the merits. The existing `counter`
  behavior tweens text from 0 to a target once, when it scrolls into view. A
  countdown is a recurring clock that stops at a deadline and formats time —
  different trigger, different cadence, different stopping condition. Reusing
  `counter` would have meant a handler that ignores most of its own parameters,
  so `countdown` is a real addition to the vocabulary rather than a stretched
  existing one.

  Two details worth naming:

  - **The macro never reads the clock.** `expand` must be pure, or two builds of
    the same tree differ and the golden fixture can't be pinned. The starting
    values come from an explicit `props.from`; without it the units render as
    placeholders the handler fills on hydrate.
  - **The authored markup carries real values**, so a page that never hydrates
    shows a sensible (if frozen) countdown rather than empty boxes.

  The handler writes only the units the markup actually authored — it never
  invents or removes DOM — and skips its timer in preview, where a ticking clock
  in an editing canvas is a distraction that also keeps a render loop alive per
  countdown on the canvas.

  Also fixes an SSR hydration mismatch in the React `Countdown`: its value is
  computed from `Date.now()`, so the server and client legitimately disagree.
  That's what `suppressHydrationWarning` exists for — the value is time-dependent
  by definition, not a mismatch to reconcile. Without it every server-rendered
  countdown logged a hydration error. Note this is a class the local
  `no-dom-in-state-initializer` ESLint rule cannot catch, since `Date.now` is not
  a DOM global.

- f9fd0a6: **`TagInput` works outside React**, via a new `tag-input` behavior.

  Reuse was checked first, as with `Countdown`. `selection-list` and
  `toggle-group` both choose among items that already exist in the markup; this
  one _creates_ them from typed text. That's a different contract, not a
  parameter, so it warranted a new type.

  **New chips are cloned from a `template` part, not constructed in JS.** This is
  the load-bearing detail. A handler that built `<span class="tag-input-chip">`
  itself would emit unprefixed class names and render unstyled in exactly the apps
  that opted into a `SilicaProvider` prefix — a failure that only appears in
  prefixed builds, which is the hardest kind to notice. Cloning keeps every class
  name in the authored markup. The golden fixture and a jsdom check both pin it
  (the cloned chip must match the authored chip's `className`).

  The value travels on a real `input[type=hidden]`, so the field submits with a
  normal form post and the `form` behavior needs no special case. Chips are
  comma-joined, matching what the React component posts.

  ### `<template>` moved onto the raw-element allowlist

  Emitting a `<template>` revealed the sanitizer was downgrading it to a `<div>`,
  which rendered the blueprint as a visible empty chip. `template` had been sitting
  in the exclusion list beside `script`, `iframe`, and `object` — a different
  category entirely: those execute or embed, while `template` is inert by
  construction (its content parses into a detached fragment that never renders and
  never executes), and its children still pass through `sanitizeElement`.

  Because that widens the security floor, it is now asserted rather than assumed:
  `verify.mjs` checks that a `<script>`, an `<iframe>`, and an `on*` handler placed
  _inside_ a template are still downgraded and stripped.

  A `hidden` chip was considered as an alternative and rejected — an author
  `display:inline-flex` on `.tag-input-chip` beats the UA `[hidden]{display:none}`
  rule, so the blueprint would become visible under exactly the CSS this library
  ships.

  Also fixes a React-parity bug found while writing the probe: React's `addTag`
  clears the field _before_ its dedupe/max checks, so a rejected duplicate still
  empties the input. The handler cleared only on success, which made the two
  layers behave differently for identical input.

### Patch Changes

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

- a90b819: Convergence pass on the sources of API drift, rather than on its symptoms.

  **One name for a component's own value callback: `onValueChange`.** The library
  already used it 22 times against 4 uses of `onChange`, but the authoring guide
  mandated `onChange` — so every new component was being written to the 15%
  pattern and the split was widening on its own. The guide is corrected, and the
  four outliers (`Rating`, `Pagination`, `Carousel`, `ThemeController`) now expose
  `onValueChange`. **`onChange` still works everywhere it did before**, marked
  `@deprecated`, so nothing breaks. The rule it encodes: `onChange` belongs to the
  native DOM handler on components that wrap a real form element — declaring your
  own shadows it, which is why each of those four carried an
  `Omit<…, "onChange">` in its props type paying for the collision.

  **`ThemeController` no longer causes a hydration mismatch.** Its `useState`
  initializer read `localStorage` and the DOM, so the server resolved one theme
  and the client another — and because that value picks the Sun vs Moon icon, the
  mismatch was guaranteed and visible. It now initializes to a value the server
  can also compute and adopts the stored theme in an effect after mount, matching
  `useTheme` and `useMediaQuery`.

  **`Carousel` no longer notifies spuriously.** The change callback fired once on
  mount (reporting a change that never happened) and re-fired on every render
  when given an inline arrow — which turns a `setState` in the handler into a
  render loop. It now fires only on real index changes.

  **`TreeView` re-flattened its entire tree on every render** in controlled mode:
  the expanded `Set` was rebuilt inline each render, so the `useMemo` depending on
  it never hit.

  **`useControllableState` is real now.** It documented itself as "the pattern
  every Silica component uses internally" while having zero component imports.
  `Rating` now uses it as the reference implementation, and the doc says plainly
  that adoption is partial and ongoing instead of claiming otherwise.

  ### Tooling

  The repo had **no ESLint config at all**. There is now a correctness-only flat
  config — no stylistic rules, and none are wanted.

  Notably, `eslint-plugin-ssr-friendly` turned out **not** to catch the SSR bug
  class it was added for: it skips nested function expressions, which is exactly
  the shape of a lazy `useState` initializer, so both hydration bugs this repo
  actually shipped were invisible to it. A local
  `silica/no-dom-in-state-initializer` rule covers the real shapes — lazy
  initializers, and helpers referenced by name — and reports the read even when
  it's `typeof`-guarded, since a guard prevents the crash but not the mismatch.
  Its RuleTester cases are the two shipped bugs verbatim, and run as part of
  `pnpm lint`.

## 0.29.0

## 0.28.0

## 0.27.0

### Patch Changes

- 4d96f1c: Accessibility + CSP hardening across the vanilla runtime and static HTML projection.

  - behaviors: hydrate no longer steals page focus (toggle-group, selection-list); tooltips are keyboard-reachable with hover persistence and generated `aria-describedby`; modal scroll-locks and inerts the background while open; CommandPalette and combobox convey the highlighted option via `aria-activedescendant` over generated ids; carousel off-screen slides are inert, dots use present-or-absent `aria-current`, and autoplay pauses on keyboard focus; overflow-list is a proper disclosure (`aria-expanded`, Escape, real accessible name); rating keeps `aria-checked` in sync; wizard marks the active step `aria-current="step"`; form submits announce success/error via a live region; menus close on Tab; `confirm()` initially focuses Cancel; dismiss parks focus before removing its root; marquee honors reduced motion; scroll-area viewports are keyboard-focusable. New `verify-a11y.mjs` probe (32 checks) locks these contracts.
  - html: `DropdownMenuContent` gets `role="menu"`, `TabsList` gets `role="tablist"`, the calendar grid is an honestly-labeled group, slider thumbs and date segments carry default `aria-label`s, OverflowList's panel drops its incorrect `role="menu"`. Embed's iframe no longer uses an inline `style` attribute, making static output run under strict CSP (`style-src` without `'unsafe-inline'`) — enforced by a new `verify-csp.mjs` probe.

## 0.26.0

## 0.25.1

## 0.25.0

## 0.24.0

## 0.23.0

## 0.22.0

### Minor Changes

- 79822a8: Host nodes (live code-component embeds) + two-tier node locking — two orthogonal, universal primitives so an authored page can carry a live, host-owned functional region (checkout, search, cart, a data grid) pinned in place. Design authority: `docs/host-nodes-and-node-locking.md`.

  - **Node locking** — new `NodeBase.locked?: "host" | "author"` (presence encodes locked; the value encodes the owner). The editing spine refuses `remove`/`move`/reparent on any locked node, `duplicate` yields an unlocked copy, and a new tier-blind `setLocked(id, owner)` primitive is undoable. The Inspector's Settings tab gains a Lock row (an author toggle, or a read-only "Locked by host" indicator with no unlock — only the host clears a host lock); the Navigator shows an owner-aware lock/shield glyph. Generalizes the outlet/root protection; no projection reads `locked`.

  - **Host nodes** — new `HostNode { kind: "host"; component; props }` in the node union (+ a `host()` kit helper). `toHtml` projects an **empty** `<div data-sui-host="…" data-sui-host-props="…">` mount point — never live framework code, preserving the framework-neutral projection promise — into which a host mounts its real component (client or SSR), the same trust model as behavior-marker hydration and `rawHtml`. Every traversal (`stampTree`/`walk`/`flattenSymbols`/`resolveTree`) passes a host node through untouched.

  - **`@wizeworks/silicaui-behaviors`** — new optional `mountHostNodes(registry, root?)` helper, the client-side companion to the mount points (symmetric with `hydrate()`); host components stay host-owned.

  - **Builder** — `BuilderHost` gains `hostComponents()` (Insert-palette entries, `pinned` inserts host-locked) and `renderHostNode()` (live canvas preview, with a labeled placeholder fallback), plus `HostComponentDef`/`HostPropDef`/`HostRenderCtx`. The engine treats a host node as a selectable **leaf** — drop-_beside_, never drop-_into_ — and `setProp` writes host props. The Inspector renders a Host panel from the component's declared props.

## 0.21.0

## 0.20.0

## 0.19.0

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

## 0.5.0

## 0.4.0
