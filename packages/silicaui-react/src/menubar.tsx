import * as React from "react";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cx } from "./lib/cx";
import { useSilicaClass } from "./lib/config";
import { usePortalContainer } from "./portal-container";
import { splitPositioning, type PositioningProps } from "./lib/positioning";

type Styled<T extends React.ElementType> = Omit<
  React.ComponentPropsWithoutRef<T>,
  "className"
> & { className?: string };

type PositionerProps = React.ComponentProps<typeof BaseMenu.Positioner>;
export type MenubarSide = NonNullable<PositionerProps["side"]>;
export type MenubarAlign = NonNullable<PositionerProps["align"]>;

export type MenubarProps = Styled<typeof BaseMenubar>;

/**
 * Silica Menubar — a bar of menus (File / Edit / View …). Behavior from Base UI
 * (arrow between menus, hover to switch once open, roving focus). Each menu is a
 * `MenubarMenu`; its popup reuses the shared `.dropdown*` surface.
 *
 *   <Menubar>
 *     <MenubarMenu>
 *       <MenubarTrigger>File</MenubarTrigger>
 *       <MenubarContent>
 *         <MenubarItem>New</MenubarItem>
 *         <MenubarSeparator />
 *         <MenubarItem>Exit</MenubarItem>
 *       </MenubarContent>
 *     </MenubarMenu>
 *   </Menubar>
 */
export const Menubar = React.forwardRef<HTMLDivElement, MenubarProps>(
  function Menubar({ className, ...rest }, ref) {
    const sc = useSilicaClass();
    return (
      <BaseMenubar ref={ref} className={cx(sc("menubar"), className)} {...rest} />
    );
  },
);

/** A single menu within the bar. */
export const MenubarMenu = BaseMenu.Root;

export type MenubarTriggerProps = Styled<typeof BaseMenu.Trigger>;

export const MenubarTrigger = React.forwardRef<
  HTMLButtonElement,
  MenubarTriggerProps
>(function MenubarTrigger({ className, ...rest }, ref) {
  const sc = useSilicaClass();
  return (
    <BaseMenu.Trigger
      ref={ref}
      className={cx(sc("menubar-trigger"), className)}
      {...rest}
    />
  );
});

export interface MenubarContentProps
  extends Omit<Styled<typeof BaseMenu.Popup>, "children">,
    PositioningProps {
  children?: React.ReactNode;
  side?: MenubarSide;
  align?: MenubarAlign;
  sideOffset?: number;
}

/**
 * Portal + positioner + the menu popup (shared dropdown surface).
 *
 * THEME ISLANDS. This surface portals to `document.body`, so its nearest
 * `[data-theme]` is the one on `<html>`, not the island it was opened from — a
 * dialog opened inside a dark panel comes up in the page's theme, silently, and
 * nothing errors. Wrap the region in
 * `<PortalContainerProvider container={islandEl}>`, or pass
 * `popupProps={{ "data-theme": "…" }}` on the components that take one.
 */
export function MenubarContent({
  className,
  children,
  side = "bottom",
  align = "start",
  sideOffset = 6,
  ...rest
}: MenubarContentProps) {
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

export function MenubarItem({
  className,
  ...rest
}: Styled<typeof BaseMenu.Item>) {
  const sc = useSilicaClass();
  return (
    <BaseMenu.Item className={cx(sc("dropdown-item"), className)} {...rest} />
  );
}

export function MenubarSeparator({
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

export function MenubarGroup(
  props: React.ComponentProps<typeof BaseMenu.Group>,
) {
  return <BaseMenu.Group {...props} />;
}

export function MenubarLabel({
  className,
  ...rest
}: Styled<typeof BaseMenu.GroupLabel>) {
  const sc = useSilicaClass();
  return (
    <BaseMenu.GroupLabel
      className={cx(sc("dropdown-label"), className)}
      {...rest}
    />
  );
}
