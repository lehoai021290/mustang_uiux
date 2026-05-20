import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * SlotSection — Figma node 3804:10681 (9 variants)
 *
 * Named placement zone for injecting page sections into a Screen layout.
 *
 * Variants (Figma componentPropertyDefinitions):
 *   - variant: creator | authorization | discovery
 *   - column:  1 | 2 | 3 | 4  (ONLY meaningful for discovery — creator/authorization always stack vertically)
 *   - row:     1 | 2 | 3 | 4 | 12  (visual hint, layout auto-flows)
 *
 * Layout per variant (per Figma layoutMode + spec):
 *   - creator:        VERTICAL flex-col, items-center, py-md (16) px-2xl (32), gap-md (16)
 *   - authorization:  VERTICAL flex-col, items-center, py-5xl (64) px-2xl (32), gap-md (16) — tall vertical padding for centered auth screens
 *   - discovery:      GRID, py-md (16) px-2xl (32), gap-xl (24) main + cross — multi-column browsing layout
 *
 * Children are typically Card / SlotCard component instances (page sections).
 */

const slotSectionVariants = cva("w-full", {
  variants: {
    variant: {
      // VERTICAL stack, children horizontally centered (Figma counterAxisAlignItems=CENTER)
      creator: "flex flex-col items-center py-md px-2xl gap-md",
      authorization: "flex flex-col items-center py-5xl px-2xl gap-md",
      // GRID with 24px gap on both axes (Figma counterAxisSpacing=24)
      discovery: "grid py-md px-2xl gap-xl",
    },
    column: {
      "1": "",
      "2": "",
      "3": "",
      "4": "",
    },
  },
  compoundVariants: [
    // column class only meaningful for discovery (GRID)
    { variant: "discovery", column: "1", className: "grid-cols-1" },
    { variant: "discovery", column: "2", className: "grid-cols-2" },
    { variant: "discovery", column: "3", className: "grid-cols-3" },
    { variant: "discovery", column: "4", className: "grid-cols-4" },
  ],
  defaultVariants: { variant: "creator", column: "1" },
})

type SlotSectionProps = React.ComponentProps<"div"> &
  VariantProps<typeof slotSectionVariants> & {
    /** Figma `row` variant — visual hint, layout auto-flows from children count. */
    row?: "1" | "2" | "3" | "4" | "12"
  }

function SlotSection({
  className,
  variant,
  column,
  row,
  children,
  ...props
}: SlotSectionProps) {
  return (
    <div
      data-slot="slot-section"
      data-variant={variant ?? "creator"}
      data-column={column ?? "1"}
      data-row={row}
      className={cn(slotSectionVariants({ variant, column }), className)}
      {...props}
    >
      {children}
    </div>
  )
}

export { SlotSection, slotSectionVariants, type SlotSectionProps }
