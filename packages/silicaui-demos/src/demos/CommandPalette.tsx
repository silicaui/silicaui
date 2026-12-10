import { useMemo, useState } from "react";
import { CommandPalette, Button } from "@wizeworks/silicaui-react";
import type { CommandItem } from "@wizeworks/silicaui-react";
import { Section, Row } from "../lib/Section";

export function CommandPaletteDemo() {
    const [open, setOpen] = useState(false);
    const [lastCommand, setLastCommand] = useState<string | null>(null);

    const items: CommandItem[] = [
        {
            id: "new-page",
            label: "Create new page",
            description: "Add a blank page to this site",
            group: "Actions",
            shortcut: "⌘N",
            onSelect: () => setLastCommand("Create new page"),
        },
        {
            id: "invite",
            label: "Invite teammate",
            group: "Actions",
            keywords: ["member", "user", "collaborator"],
            onSelect: () => setLastCommand("Invite teammate"),
        },
        {
            id: "theme-light",
            label: "Switch to light theme",
            group: "Preferences",
            onSelect: () => setLastCommand("Switch to light theme"),
        },
        {
            id: "theme-dark",
            label: "Switch to dark theme",
            group: "Preferences",
            onSelect: () => setLastCommand("Switch to dark theme"),
        },
        {
            id: "billing",
            label: "Open billing settings",
            group: "Preferences",
            disabled: true,
            onSelect: () => setLastCommand("Open billing settings"),
        },
    ];

    return (
        <>
            <Section title="Real use · ⌘K launcher (try the hotkey too)">
                <Row>
                    <Button color="primary" onClick={() => setOpen(true)}>
                        Open command palette
                    </Button>
                    {lastCommand && (
                        <span className="text-sm">Ran: {lastCommand}</span>
                    )}
                </Row>
                <CommandPalette items={items} open={open} onOpenChange={setOpen} />
            </Section>
            <ControlledQuerySection />
        </>
    );
}

const PEOPLE = ["Ana Ruiz", "Ben Okafor", "Chen Wei", "Dana Fox", "Eli Novak"];

/**
 * The app owns the query: `onQueryChange` reports each keystroke, the matches
 * come back as `items` (here from a local list standing in for a server), and
 * `filter={false}` shows them as given. People appear only once something is
 * typed. `label` and `inputLabel` name the dialog and box in Spanish.
 */
function ControlledQuerySection() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");

    const items = useMemo<CommandItem[]>(() => {
        const q = query.trim().toLowerCase();
        const actions: CommandItem[] = [
            { id: "new", label: "Nueva factura", group: "Acciones" },
            { id: "settings", label: "Ajustes", group: "Acciones" },
        ].filter((it) => !q || it.label.toLowerCase().includes(q));
        const people: CommandItem[] = q
            ? PEOPLE.filter((name) => name.toLowerCase().includes(q)).map((name) => ({
                  id: name,
                  label: name,
                  group: "Personas",
              }))
            : [];
        return [...actions, ...people];
    }, [query]);

    return (
        <Section title="Controlled query · results from the app, Spanish labels">
            <Row>
                <Button onClick={() => setOpen(true)}>Abrir paleta</Button>
                <span className="text-sm">Query: {query || "(empty)"}</span>
            </Row>
            <CommandPalette
                items={items}
                open={open}
                onOpenChange={setOpen}
                query={query}
                onQueryChange={setQuery}
                filter={false}
                hotkey={false}
                label="Paleta de comandos"
                inputLabel="Buscar comandos"
                placeholder="Escribe un comando o busca…"
                emptyMessage="Sin resultados."
            />
        </Section>
    );
}
