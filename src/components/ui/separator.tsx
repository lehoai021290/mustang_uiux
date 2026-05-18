import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * SprouX Separator
 *
 * Figma: [SprouX - DS] Foundation & Component
 *
 * Horizontal or vertical divider line.
 */
function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical"
  decorative?: boolean
}) {
  return (
    <div
      data-slot="separator"
      role={decorative ? "none" : "separator"}
      aria-orientation={decorative ? undefined : orientation}
      data-orientation={orientation}
      className={cn(
        "shrink-0 bg-border",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        className
      )}
      {...props}
    />
  )
}

/**
 * SeparatorDot — inline dot divider for metadata strings.
 *
 * Figma: [SprouX - DS] Foundation & Component (node 4212:13538)
 *
 * Usage: "Author · 5 min read · Apr 20"
 *   <span>Author</span>
 *   <SeparatorDot spacing="regular" />
 *   <span>5 min read</span>
 *
 * spacing:
 *   none     — dot only, no surrounding space
 *   regular  — 8px container, opacity-80
 *   spacious — 16px container
 */
function SeparatorDot({
  spacing = "none",
  className,
  ...props
}: React.ComponentProps<"span"> & {
  spacing?: "none" | "regular" | "spacious"
}) {
  return (
    <span
      data-slot="separator-dot"
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center shrink-0",
        spacing === "regular" && "size-2 opacity-80",
        spacing === "spacious" && "size-4",
        className
      )}
      {...props}
    >
      <span className="size-[3px] rounded-full bg-current" />
    </span>
  )
}

export { Separator, SeparatorDot }
