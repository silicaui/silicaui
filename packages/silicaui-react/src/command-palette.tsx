import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { cx } from "./lib/cx";
import { useSilicaClass } from "./lib/config";
import { useControllableState } from "./lib/use-controllable-state";
import { usePortalContainer } from "./portal-container";

export interface CommandItem {
  /** Stable identity (also the React key). */
  id: string;
  /** Primary text shown in the row. */
  label: string;
  /** Optional secondary line under the label. */
  description?: string;
  /** Optional leading icon (already an element, e.g. an `<svg>`). */
  icon?: React.ReactNode;
  /** Optional trailing shortcut hint, display-only (e.g. `"⌘P"`). */
  shortcut?: string;
  /** Extra terms to match against beyond the label/description. */
  keywords?: string[];
  /** Group heading this item lives under. */
  group?: string;
  disabled?: boolean;
  /** Run when the item is chosen (click or Enter). */
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  /** The commands to show and filter. */
  items: CommandItem[];
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Controlled search text. Pair with `onQueryChange` to load results from a
   * server, or to show some groups only once something is typed.
   */
  query?: string;
  /**
   * Uncontrolled initial search text, and the text the box is reset to each
   * time the palette opens. Defaults to `""`.
   */
  defaultQuery?: string;
  /**
   * Fires with the new search text on every keystroke, and when the palette
   * resets it on opening.
   */
  onQueryChange?: (query: string) => void;
  /**
   * Which `items` to show for the current query. By default an item shows when
   * its label, description, group or keywords contain the query, and every item
   * shows while the query is empty. Pass a function to decide yourself (it is
   * called for every item, even with an empty query), or `false` to show
   * `items` exactly as given, for results already filtered on a server.
   */
  filter?: false | ((item: CommandItem, query: string) => boolean);
  /** Search box placeholder. */
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyMessage?: string;
  /** Accessible name of the palette dialog. Defaults to `"Command palette"`. */
  label?: string;
  /** Accessible name of the search box. Defaults to `"Search commands"`. */
  inputLabel?: string;
  /**
   * Global toggle hotkey. `true` (default) binds ⌘K / Ctrl+K; pass a single
   * letter to rebind (still combined with ⌘/Ctrl); `false` disables it.
   */
  hotkey?: boolean | string;
  className?: string;
}

interface GroupEntry {
  item: CommandItem;
  index: number;
}

/** The built-in match: label, description, group or keywords contain the query. */
function matchesQuery(item: CommandItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = [item.label, item.description, item.group, ...(item.keywords ?? [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

const SearchIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

/**
 * CommandPalette — a ⌘K launcher. Feed it a flat `items` list (optionally
 * grouped); it filters as you type, moves the highlight with ↑/↓, runs the
 * active command on Enter, and closes on Escape or backdrop click. Opens on
 * ⌘K/Ctrl+K by default, or drive it with `open`/`onOpenChange`.
 *
 * The search text can be read or driven with `query`/`onQueryChange`. For
 * results from a server, pass `filter={false}` and feed the matches back as
 * `items`. The search box is an ARIA combobox over the listbox, so a screen
 * reader announces the highlighted row as the arrow keys move it. `label` and
 * `inputLabel` name the dialog and the search box in the app's language.
 *
 *   <CommandPalette
 *     items={results}
 *     query={q}
 *     onQueryChange={setQ}
 *     filter={false}
 *     label="Paleta de comandos"
 *     inputLabel="Buscar comandos"
 *   />
 *
 * THEME ISLANDS. This surface portals to `document.body`, so its nearest
 * `[data-theme]` is the one on `<html>`, not the island it was opened from — a
 * dialog opened inside a dark panel comes up in the page's theme, silently, and
 * nothing errors. Wrap the region in
 * `<PortalContainerProvider container={islandEl}>`, or pass
 * `popupProps={{ "data-theme": "…" }}` on the components that take one.
 */
export function CommandPalette({
  items,
  open,
  defaultOpen,
  onOpenChange,
  query: queryProp,
  defaultQuery = "",
  onQueryChange,
  filter,
  placeholder = "Type a command or search…",
  emptyMessage = "No results found.",
  label = "Command palette",
  inputLabel = "Search commands",
  hotkey = true,
  className,
}: CommandPaletteProps) {
  const sc = useSilicaClass();
  const portalContainer = usePortalContainer();
  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen ?? false);
  const isOpen = isControlled ? open : internalOpen;

  const [query, setQuery] = useControllableState({
    value: queryProp,
    defaultValue: defaultQuery,
    onChange: onQueryChange,
  });
  const [activeIndex, setActiveIndex] = React.useState(0);
  const listRef = React.useRef<HTMLDivElement>(null);

  const baseId = React.useId();
  const listId = `${baseId}-list`;
  const optionId = (index: number) => `${baseId}-option-${index}`;

  // Every time the palette opens, however it was opened (the hotkey, or an
  // `open` prop the app flipped), it starts from `defaultQuery` with the first
  // row active. A controlled query hears about the reset through onQueryChange.
  const wasOpen = React.useRef(isOpen);
  const resetQuery = React.useRef(() => {});
  resetQuery.current = () => {
    if (query !== defaultQuery) setQuery(defaultQuery);
    setActiveIndex(0);
  };

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
      // Reset in the same batch as the open, so the stale text never paints.
      if (next) resetQuery.current();
    },
    [isControlled, onOpenChange],
  );

  // An `open` prop flipped by the app does not pass through setOpen.
  React.useEffect(() => {
    if (isOpen && !wasOpen.current) resetQuery.current();
    wasOpen.current = isOpen;
  }, [isOpen]);

  // Global ⌘K / Ctrl+K (or the custom letter) toggles the palette.
  React.useEffect(() => {
    if (!hotkey) return;
    const key = (typeof hotkey === "string" ? hotkey : "k").toLowerCase();
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === key && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!isOpen);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hotkey, isOpen, setOpen]);

  const filtered = React.useMemo(() => {
    if (filter === false) return items;
    const match = filter ?? matchesQuery;
    return items.filter((it) => match(it, query));
  }, [items, query, filter]);

  // Bucket into groups, preserving first-seen group order + the flat index.
  const groups = React.useMemo(() => {
    const map = new Map<string | undefined, GroupEntry[]>();
    filtered.forEach((item, index) => {
      const bucket = map.get(item.group);
      if (bucket) bucket.push({ item, index });
      else map.set(item.group, [{ item, index }]);
    });
    return [...map.entries()];
  }, [filtered]);

  // Keep the active row valid + in view.
  React.useEffect(() => {
    if (activeIndex >= filtered.length) setActiveIndex(0);
  }, [filtered.length, activeIndex]);

  React.useEffect(() => {
    listRef.current?.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen]);

  const move = (dir: 1 | -1) => {
    const n = filtered.length;
    if (n === 0) return;
    let i = activeIndex;
    for (let step = 0; step < n; step++) {
      i = (i + dir + n) % n;
      if (!filtered[i]?.disabled) break;
    }
    setActiveIndex(i);
  };

  const select = (index: number) => {
    const it = filtered[index];
    if (!it || it.disabled) return;
    it.onSelect?.();
    setOpen(false);
  };

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(-1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      select(activeIndex);
    }
    // Escape falls through to Base UI Dialog, which closes the palette.
  };

  const activeId = filtered[activeIndex] ? optionId(activeIndex) : undefined;

  return (
    <BaseDialog.Root open={isOpen} onOpenChange={setOpen}>
      <BaseDialog.Portal container={portalContainer}>
        <BaseDialog.Backdrop className={cx(sc("command-palette-backdrop"))} />
        <BaseDialog.Popup
          className={cx(sc("command-palette-popup"), className)}
          aria-label={label}
        >
          <div className={cx(sc("command-palette-search"))}>
            <span className={cx(sc("command-palette-search-icon"))}>
              {SearchIcon}
            </span>
            <input
              autoFocus
              type="text"
              role="combobox"
              className={cx(sc("command-palette-input"))}
              placeholder={placeholder}
              value={query}
              spellCheck={false}
              autoComplete="off"
              aria-label={inputLabel}
              aria-expanded={true}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeId}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={onInputKeyDown}
            />
          </div>

          <div
            className={cx(sc("command-palette-list"))}
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
          >
            {filtered.length === 0 ? (
              <div className={cx(sc("command-palette-empty"))}>{emptyMessage}</div>
            ) : (
              groups.map(([groupKey, entries], groupIndex) => {
                const groupLabelId = `${baseId}-group-${groupIndex}`;
                return (
                  <div
                    key={groupKey ?? "\u0000"}
                    className={cx(sc("command-palette-group"))}
                    role={groupKey ? "group" : undefined}
                    aria-labelledby={groupKey ? groupLabelId : undefined}
                  >
                    {groupKey && (
                      <div
                        id={groupLabelId}
                        className={cx(sc("command-palette-group-label"))}
                      >
                        {groupKey}
                      </div>
                    )}
                    {entries.map(({ item, index }) => (
                      <div
                        key={item.id}
                        id={optionId(index)}
                        className={cx(sc("command-palette-item"))}
                        role="option"
                        aria-selected={index === activeIndex}
                        aria-disabled={item.disabled || undefined}
                        data-active={index === activeIndex || undefined}
                        data-disabled={item.disabled || undefined}
                        onPointerMove={() => setActiveIndex(index)}
                        onClick={() => select(index)}
                      >
                        {item.icon && (
                          <span className={cx(sc("command-palette-item-icon"))}>
                            {item.icon}
                          </span>
                        )}
                        <span className={cx(sc("command-palette-item-body"))}>
                          <span className={cx(sc("command-palette-item-label"))}>
                            {item.label}
                          </span>
                          {item.description && (
                            <span className={cx(sc("command-palette-item-desc"))}>
                              {item.description}
                            </span>
                          )}
                        </span>
                        {item.shortcut && (
                          <span className={cx(sc("command-palette-item-shortcut"))}>
                            {item.shortcut}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })
            )}
          </div>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
