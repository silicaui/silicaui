---
"@wizeworks/silicaui": patch
"@wizeworks/silicaui-react": minor
---

Fixes found building an app on 0.61.0, plus new CommandPalette props.

- **Floating lists no longer draw under a Dialog or Drawer.** Base UI's Positioner wraps each popup and is placed with a transform, so it is a stacking context and the popup's own `z-index` only counted inside it. Every Positioner now carries a family class on the popover layer: `select-positioner` (Select, Combobox, MultiSelect, Autocomplete), `dropdown-positioner` (DropdownMenu, ContextMenu, Menubar), `popover-positioner`, `preview-card-positioner`, `calendar-positioner` (DatePicker) at `--z-popover`, and `tooltip-positioner` at `--z-tooltip`. An app workaround that set `z-index` on the positioner can be removed.
- **Enter in a MultiSelect no longer submits its form.** With nothing highlighted, Base UI lets Enter through so a single-value combobox can submit; MultiSelect now cancels it. Enter on a highlighted item still adds it.
- **A top or bottom Drawer sizes to its content.** It was a fixed `16rem`; it is now `height: auto` up to `85dvh`, then scrolls. Pass a height class (`className="h-96"`) for a fixed size. Left and right drawers are unchanged.
- **CommandPalette reports and accepts its query.** New props: `query`, `defaultQuery`, `onQueryChange(query)`, and `filter` (a function `(item, query) => boolean`, or `false` to show `items` as given, for results filtered on a server). The built-in match is still the default. The query still resets each time the palette opens, now also when the app flips `open`, and a controlled query hears it through `onQueryChange`.
- **CommandPalette names are translatable.** `label` (default `"Command palette"`) names the dialog and `inputLabel` (default `"Search commands"`) names the search box.
- **CommandPalette is a real combobox for screen readers.** The search box is `role="combobox"` with `aria-expanded`, `aria-controls` (the listbox id), `aria-autocomplete="list"` and `aria-activedescendant` (the highlighted option's id), so the highlighted row is announced as the arrow keys move it. Each group is a `role="group"` labelled by its heading.

New checks: `verify-positioner-layer.mjs`, `verify-multi-select-enter.mjs` and `verify-command-palette.mjs` in silicaui-react; `verify:drawer-sheet` and new positioner cases in `verify:layering` in silicaui.
