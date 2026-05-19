import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { ChevronDown, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * SprouX Sidebar — Figma node 6146:42674
 *
 * Mirrors Figma's component-set organization:
 *  - Sidebar              ← SidebarLeft / role=default (240×640, no collapse)
 *  - SidebarItem          ← SidebarItemExpanded1stLevel (variants: base/expanded/collapsed/dropdown/badge/callout)
 *  - SidebarItem2ndLevel  ← SidebarItemExpanded2ndLevel (160×32, padding 4/8)
 *  - SidebarItemCollapsed ← SidebarItemCollapsed (37×36 icon-only square)
 *  - SidebarGroupLabel    ← SidebarGroupLabel (variants: base/action)
 *  - SidebarMiniButton    ← SidebarMiniButton (16×16 icon button)
 *
 * Figma's SidebarLeft has a single `role=default` variant — no collapse toggle.
 * Layout / responsive behavior is consumer-owned (no SidebarProvider state machine).
 */

// ─── Container ────────────────────────────────────────────────────────────
// Figma SidebarLeft role=default: 240×640, padding py=16 px=20, VERTICAL, bg --sidebar.

function Sidebar({ className, children, ...props }: React.ComponentProps<"aside">) {
  return (
    <aside
      data-slot="sidebar"
      role="navigation"
      aria-label="Sidebar"
      className={cn(
        "flex h-full w-60 shrink-0 flex-col gap-0 bg-sidebar text-sidebar-foreground px-lg py-md",
        className,
      )}
      {...props}
    >
      {children}
    </aside>
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-header" className={cn("flex flex-col gap-xs pb-md", className)} {...props} />
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("flex flex-col gap-xs pt-md mt-auto", className)} {...props} />
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn("flex min-h-0 flex-1 flex-col gap-md overflow-auto", className)}
      {...props}
    />
  )
}

// ─── Group ─────────────────────────────────────────────────────────────────

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group" className={cn("flex flex-col gap-xs", className)} {...props} />
}

function SidebarGroupContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group-content" className={cn("flex flex-col", className)} {...props} />
}

// ─── SidebarGroupLabel — Figma 160×30, padding 7/12, gap 8, no radius ────
// Variants: base | action  (action adds a SidebarMiniButton on the right)

const sidebarGroupLabelVariants = cva(
  // Figma SidebarGroupLabel: 160×30, padding 7/12 (py centered via h-[30] + content 16). Text color #afafab = sidebar-muted.
  "flex h-[30px] shrink-0 items-center gap-xs px-sm typo-paragraph-xs-medium text-sidebar-muted select-none",
  {
    variants: {
      // Figma variants: base | action (with +) | expanded (chevron-down) | collapsed (chevron-right).
      // action/expanded/collapsed all use justify-between to push the right-slot MiniButton to the edge.
      variant: {
        base: "",
        action: "justify-between",
        expanded: "justify-between",
        collapsed: "justify-between",
      },
    },
    defaultVariants: { variant: "base" },
  },
)

function SidebarGroupLabel({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean } & VariantProps<typeof sidebarGroupLabelVariants>) {
  const Comp = asChild ? Slot : "div"
  return (
    <Comp
      data-slot="sidebar-group-label"
      className={cn(sidebarGroupLabelVariants({ variant }), className)}
      {...props}
    />
  )
}

// ─── Menu list ─────────────────────────────────────────────────────────────

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  // Figma Menu wrapper: itemSpacing 8px
  return <ul data-slot="sidebar-menu" className={cn("flex w-full min-w-0 flex-col gap-xs", className)} {...props} />
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" className={cn("relative", className)} {...props} />
}

// ─── SidebarItem — Figma SidebarItemExpanded1stLevel ──────────────────────
// 200×32 (actual usage), padding py=6 px=12, OUTER gap 8, radius 6.
// Inner AL frame (icon + label) has gap 12 — modeled here with `gap-sm` outer,
// plus `ml-auto` on the right-slot (badge / chevron / mini-button) so it pins right.
// Variants (right-slot affordance):
//   base     — label only
//   expanded — chevron-down (group open)
//   collapsed — chevron-right (group closed)
//   dropdown  — SidebarMiniButton on right (pass as child with `ml-auto`)
//   badge     — SidebarBadge on right (already has `ml-auto`)
//   callout   — shorter (32px), italic-ish label, no icon

const sidebarItemVariants = cva(
  [
    // Figma master (component definition): 160×36 base, 160×32 callout. We follow the master spec — h-size-md (36) for base.
    "group/sidebar-item peer/sidebar-item flex h-size-md w-full items-center gap-sm overflow-hidden rounded-md py-2xs px-sm",
    // Text + icon both inherit `text-sidebar-foreground` (slate-950). Active/hover only changes BG — Figma keeps text dark.
    "text-left typo-paragraph-sm text-sidebar-foreground outline-none transition-colors",
    "hover:bg-sidebar-accent-hover",
    "focus-visible:shadow-focus-ring-sidebar",
    "disabled:pointer-events-none disabled:opacity-50",
    "aria-disabled:pointer-events-none aria-disabled:opacity-50",
    // Active stays on sidebar-accent even when hovered (Figma active-hover variant).
    "data-[active=true]:bg-sidebar-accent data-[active=true]:hover:bg-sidebar-accent data-[active=true]:font-semibold",
    "data-[state=open]:bg-sidebar-accent-hover",
    "[&>svg]:size-md [&>svg]:shrink-0",
    // Label = first <span>: fill remaining space + truncate. Right-slot spans (e.g. badge) auto-size.
    "[&>span:first-of-type]:flex-1 [&>span:first-of-type]:truncate [&>span:first-of-type]:min-w-0",
  ].join(" "),
  {
    variants: {
      variant: {
        base: "",
        expanded: "",
        collapsed: "",
        dropdown: "",
        badge: "",
        // Figma callout: 32px tall (4px shorter than base 36) + icon rendered inside a 24×24 dark-foreground circle with 2px inner padding.
        // CSS upgrades the consumer's plain SVG icon → dark circle (size-xl, p-4xs, rounded-full, bg-foreground, text-background).
        callout: "!h-size-sm [&>svg]:!size-xl [&>svg]:!p-4xs [&>svg]:!rounded-full [&>svg]:!bg-foreground [&>svg]:!text-background",
      },
    },
    defaultVariants: { variant: "base" },
  },
)

type SidebarItemProps = React.ComponentProps<"button"> & {
  asChild?: boolean
  isActive?: boolean
  /** When set, renders a chevron / mini-button / badge on the right per variant. */
} & VariantProps<typeof sidebarItemVariants>

function SidebarItem({
  asChild = false,
  isActive = false,
  variant,
  className,
  children,
  ...props
}: SidebarItemProps) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      data-slot="sidebar-item"
      data-active={isActive}
      data-variant={variant ?? "base"}
      className={cn(sidebarItemVariants({ variant }), className)}
      {...props}
    >
      {children}
      {variant === "expanded" && (
        // Figma "Right icon" BOOLEAN_OPERATION fill = sidebar-foreground (#252522), 16×16 slot
        <ChevronDown aria-hidden className="ml-auto !size-md text-sidebar-foreground shrink-0" />
      )}
      {variant === "collapsed" && (
        // Figma "Right icon" BOOLEAN_OPERATION fill = sidebar-foreground (#252522), 16×16 slot
        <ChevronRight aria-hidden className="ml-auto !size-md text-sidebar-foreground shrink-0" />
      )}
    </Comp>
  )
}

// ─── SidebarItemCollapsed — Figma 37×36 icon-only square ─────────────────
// Padding py=4 px=12, radius 6, no label. States: default | active.

const sidebarItemCollapsedVariants = cva(
  [
    "flex h-size-md w-size-md items-center justify-center rounded-md py-3xs px-sm",
    // Icon defaults to muted gray (#6f6f6a), darkens to foreground (#252522) when active per Figma.
    "text-muted-foreground transition-colors outline-none",
    "hover:bg-sidebar-accent-hover",
    "focus-visible:shadow-focus-ring-sidebar",
    "data-[active=true]:bg-sidebar-accent data-[active=true]:hover:bg-sidebar-accent data-[active=true]:text-sidebar-foreground",
    "[&>svg]:size-md [&>svg]:shrink-0",
  ].join(" "),
)

function SidebarItemCollapsed({
  asChild = false,
  isActive = false,
  className,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean; isActive?: boolean }) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      data-slot="sidebar-item-collapsed"
      data-active={isActive}
      className={cn(sidebarItemCollapsedVariants(), className)}
      {...props}
    />
  )
}

// ─── SidebarItem2ndLevel — Figma SidebarItemExpanded2ndLevel ─────────────
// 160×32, padding py=4 px=8, gap 0. Wrap in <SidebarMenuSub>.

/**
 * SidebarItem2ndLevel — Figma SidebarItemExpanded2ndLevel (160×32, padding 4/8).
 *
 * Structure per Figma:
 *   container H pad=4/8
 *     ├─ leaf 20×20 (with vertical divider 1×40 that overflows ±4 to bridge gaps)
 *     └─ AL 124×28 pad=4/4 rad=6 → active state fills only AL (NOT outer)
 *
 * The 1px vertical divider extends 4px above and below the item to create a
 * continuous tree-connector line across stacked sub-items (gap-3xs on SidebarMenuSub).
 */
function SidebarItem2ndLevel({
  asChild = false,
  isActive = false,
  className,
  children,
  ...props
}: React.ComponentProps<"a"> & { asChild?: boolean; isActive?: boolean }) {
  const Comp = asChild ? Slot : "a"
  return (
    <Comp
      data-slot="sidebar-item-2nd-level"
      data-active={isActive}
      className={cn(
        "group/sidebar-item-2nd relative flex h-size-sm w-full py-3xs px-xs outline-none",
        className,
      )}
      {...props}
    >
      {/* Leaf column with a 1px vertical divider extending ±4px outside the item to bridge SidebarMenuSub gaps. */}
      <div className="relative w-size-lg shrink-0">
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 inset-y-[-8px] w-px bg-sidebar-border"
        />
      </div>
      {/* AL inner — bg/radius applied here (not outer), per Figma active variant. */}
      <div
        className={cn(
          "flex flex-1 min-w-0 items-center gap-xs px-3xs rounded-md transition-colors",
          "typo-paragraph-sm text-sidebar-foreground",
          "group-hover/sidebar-item-2nd:bg-sidebar-accent-hover",
          "group-data-[active=true]/sidebar-item-2nd:bg-sidebar-accent",
          "group-data-[active=true]/sidebar-item-2nd:font-semibold",
          "group-data-[active=true]/sidebar-item-2nd:group-hover/sidebar-item-2nd:bg-sidebar-accent",
          "group-focus-visible/sidebar-item-2nd:shadow-focus-ring-sidebar",
          "[&>svg]:size-md [&>svg]:shrink-0",
          "[&>span:last-child]:truncate [&>span:last-child]:min-w-0",
        )}
      >
        {children}
      </div>
    </Comp>
  )
}

function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  // Indent under parent so the leaf icon column aligns with the parent label
  return (
    <ul
      data-slot="sidebar-menu-sub"
      className={cn("ml-2xl flex min-w-0 flex-col gap-3xs py-3xs", className)}
      {...props}
    />
  )
}

function SidebarMenuSubItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-sub-item" className={cn("", className)} {...props} />
}

// ─── SidebarMiniButton — Figma 16×16 icon button (group action / item dropdown) ──
// States: default | hover-active.

function SidebarMiniButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      data-slot="sidebar-mini-button"
      className={cn(
        // Figma SidebarMiniButton: 16×16, default no fill, hover-active fill=#f3f3f2 (sidebar-accent) + radius=full.
        "inline-flex size-md items-center justify-center rounded-full text-muted-foreground transition-colors",
        "hover:bg-sidebar-accent",
        "focus-visible:shadow-focus-ring-sidebar outline-none",
        "[&>svg]:size-[14px] [&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  )
}

// ─── SidebarBadge — Figma SidebarBadge (node 848:48013) ──────────────────
// Hug content with min-h=24, padding px=8 py=3 (centered via flex), radius 8, transparent bg.
// Text: 12px semibold, color sidebar-foreground. Used on right of SidebarItem (variant=badge).

function SidebarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="sidebar-badge"
      className={cn(
        "ml-auto inline-flex min-h-size-xxs items-center justify-center gap-2xs rounded-lg px-xs",
        "typo-paragraph-xs-semibold tabular-nums text-sidebar-foreground select-none",
        className,
      )}
      {...props}
    />
  )
}

// ─── SidebarSeparator ─────────────────────────────────────────────────────

function SidebarSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-separator"
      role="separator"
      className={cn("h-px w-full bg-sidebar-border my-xs", className)}
      {...props}
    />
  )
}

export {
  Sidebar,
  SidebarHeader,
  SidebarFooter,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarBadge,
  SidebarSeparator,
  SidebarItem,
  SidebarItem2ndLevel,
  SidebarItemCollapsed,
  SidebarMiniButton,
  sidebarItemVariants,
  type SidebarItemProps,
}
