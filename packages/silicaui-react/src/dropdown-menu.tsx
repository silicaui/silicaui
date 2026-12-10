import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cx } from "./lib/cx";
import { useSilicaClass } from "./lib/config";
import { usePortalContainer } from "./portal-container";
import { splitPositioning, type PositioningProps } from "./lib/positioning";

type Styled<T extends React.ElementType> = Omit<
  React.ComponentPropsWithoutRef<T>,
  "className"
> & { className?: string };

const asRender = (el: React.ReactElement) =>
  el as React.ReactElement<Record<string, unknown>>;

type PositionerProps = React.ComponentProps<typeof BaseMenu.Positioner>;
export type DropdownMenuSide = NonNullable<PositionerProps["side"]>;
export type DropdownMenuAlign = NonNullable<PositionerProps["align"]>;

export type DropdownMenuProps = React.ComponentProps<typeof BaseMenu.Root>;

/**
 * Silica Dropdown Menu — a command menu (Base UI: roving focus, typeahead,
 * dismissal). Distinct from the static `Menu` nav-list.
 *
 *   <DropdownMenu>
 *     <DropdownMenuTrigger><Button variant="outline">Options</Button></DropdownMenuTrigger>
 *     <DropdownMenuContent>
 *       <DropdownMenuLabel>Actions</DropdownMenuLabel>
 *       <DropdownMenuItem onClick={…}>Edit</DropdownMenuItem>
 *       <DropdownMenuItem onClick={…}>Duplicate</DropdownMenuItem>
 *       <DropdownMenuSeparator />
 *       <DropdownMenuItem disabled>Archive</DropdownMenuItem>
 *     </DropdownMenuContent>
 *   </DropdownMenu>
 */
export const DropdownMenu = BaseMenu.Root;

export function DropdownMenuTrigger({ children }: { children: React.ReactElement }) {
  return <BaseMenu.Trigger render={asRender(children)} />;
}

export interface DropdownMenuContentProps
  extends Omit<Styled<typeof BaseMenu.Popup>, "children">,
    PositioningProps {
  children?: React.ReactNode;
  side?: DropdownMenuSide;
  align?: DropdownMenuAlign;
  sideOffset?: number;
}

/**
 * Portal + positioner + the menu popup.
 *
 * THEME ISLANDS. This surface portals to `document.body`, so its nearest
 * `[data-theme]` is the one on `<html>`, not the island it was opened from — a
 * dialog opened inside a dark panel comes up in the page's theme, silently, and
 * nothing errors. Wrap the region in
 * `<PortalContainerProvider container={islandEl}>`, or pass
 * `popupProps={{ "data-theme": "…" }}` on the components that take one.
 */
export function DropdownMenuContent({
  className,
  children,
  side = "bottom",
  align = "start",
  sideOffset = 6,
  ...rest
}: DropdownMenuContentProps) {
  const sc = useSilicaClass();
  const portalContainer = usePortalContainer();
  const [positioning, popupProps] = splitPositioning(rest);
  return (
    <BaseMenu.Portal container={portalContainer}>
      <BaseMenu.Positioner className={cx(sc("dropdown-positioner"))} side={side} align={align} sideOffset={sideOffset} {...positioning}>
        <BaseMenu.Popup className={cx(sc("dropdown"), className)} {...popupProps}>
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

export function DropdownMenuItem({ className, ...rest }: Styled<typeof BaseMenu.Item>) {
  const sc = useSilicaClass();
  return <BaseMenu.Item className={cx(sc("dropdown-item"), className)} {...rest} />;
}

export function DropdownMenuSeparator({
  className,
  ...rest
}: Styled<typeof BaseMenu.Separator>) {
  const sc = useSilicaClass();
  return (
    <BaseMenu.Separator
      className={cx(sc("dropdown-separator"), className)}
      {...rest}
    />
  );
}

export function DropdownMenuGroup(props: React.ComponentProps<typeof BaseMenu.Group>) {
  return <BaseMenu.Group {...props} />;
}

export function DropdownMenuLabel({
  className,
  ...rest
}: Styled<typeof BaseMenu.GroupLabel>) {
  const sc = useSilicaClass();
  return (
    <BaseMenu.GroupLabel className={cx(sc("dropdown-label"), className)} {...rest} />
  );
}
