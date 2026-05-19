import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * SprouX Tabs
 *
 * Figma: [SprouX - DS] Foundation & Component
 *   TabsList    (9:639)    — size md/sm/xs, content label/icon/icon-label
 *   TabsTrigger (9:634)    — size md/sm/xs, state, showCounter
 *   TabsCounter (189:43120) — count badge
 *
 * Size mapping (Figma → code):
 *   md: trigger h-28px, px-10px, py-4px, rounded-lg, gap-8px | list p-3xs rounded-xl
 *   sm: trigger h-24px, px-8px,  py-2px, rounded-lg, gap-6px | list p-3xs rounded-xl
 *   xs: trigger h-20px, px-6px,  py-0,   rounded-md, gap-4px | list p-4xs rounded-lg
 *
 * Set size once on TabsList — propagates to TabsTrigger via TabsSizeContext.
 */

type TabsSize = "md" | "sm" | "xs"
const TabsSizeContext = React.createContext<TabsSize>("sm")

// ─── TabsCounter (Figma 189:43120) ──────────────────────────────────────────

function TabsCounter({
  className,
  children,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="tabs-counter"
      className={cn(
        "inline-flex items-center justify-center",
        "h-4 min-w-4 px-[4px]",
        "bg-accent-selected rounded-full",
        "typo-paragraph-xs-semibold text-foreground leading-none",
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}

// ─── TabsList variants ───────────────────────────────────────────────────────

const tabsListVariants = cva(
  "inline-flex items-center justify-center bg-accent text-foreground",
  {
    variants: {
      size: {
        // Figma: p-3xs (4px), rounded-xl (12px)
        md: "p-3xs rounded-xl",
        sm: "p-3xs rounded-xl",
        // Figma: p-4xs (2px), rounded-lg (8px)
        xs: "p-[2px] rounded-lg",
      },
    },
    defaultVariants: { size: "sm" },
  }
)

// ─── TabsTrigger variants ────────────────────────────────────────────────────

const tabsTriggerVariants = cva(
  [
    "inline-flex items-center justify-center whitespace-nowrap",
    "transition-all cursor-pointer",
    "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
    "disabled:pointer-events-none disabled:opacity-50",
    "data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm",
    "[&:not([data-state=active])]:hover:bg-accent",
  ].join(" "),
  {
    variants: {
      size: {
        // Figma md: h-28px, px-10px, py-4px, rounded-lg(8px), gap-xs(8px), typo-sm-semibold
        md: "h-[28px] px-[10px] py-3xs rounded-lg gap-xs typo-paragraph-sm-semibold [&_svg:not([class*='size-'])]:size-lg",
        // Figma sm: h-24px, px-8px, py-2px, rounded-lg(8px), gap-6px, typo-sm-semibold
        sm: "h-[24px] px-xs py-[2px] rounded-lg gap-[6px] typo-paragraph-sm-semibold [&_svg:not([class*='size-'])]:size-lg",
        // Figma xs: h-20px, px-6px, py-0, rounded-md(6px), gap-3xs(4px), typo-xs-semibold
        xs: "h-[20px] px-[6px] py-0 rounded-md gap-3xs typo-paragraph-xs-semibold [&_svg:not([class*='size-'])]:size-md",
      },
    },
    defaultVariants: { size: "sm" },
  }
)

// ─── Sub-components ──────────────────────────────────────────────────────────

function Tabs(props: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" {...props} />
}

function TabsList({
  className,
  size = "sm",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & { size?: TabsSize }) {
  return (
    <TabsSizeContext.Provider value={size}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        className={cn(tabsListVariants({ size }), className)}
        {...props}
      />
    </TabsSizeContext.Provider>
  )
}

function TabsTrigger({
  className,
  size: sizeProp,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger> & { size?: TabsSize }) {
  const ctxSize = React.useContext(TabsSizeContext)
  const size = sizeProp ?? ctxSize
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(tabsTriggerVariants({ size }), className)}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "mt-xs focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
        className
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, TabsCounter, tabsTriggerVariants, tabsListVariants }
