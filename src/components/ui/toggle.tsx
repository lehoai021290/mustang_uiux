import * as React from "react"
import * as TogglePrimitive from "@radix-ui/react-toggle"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * SprouX Toggle
 *
 * Figma: [SprouX - DS] Foundation & Component
 *   ButtonGroup (6039:606267) — size lg/md/sm/xs, variant default/outline
 *
 * Props:
 *   variant  — "default" (ghost) | "outline"
 *   size     — "lg"(40px) | "md"(36px) | "sm"(32px) | "xs"(24px)
 *   position — "single" | "left" | "middle" | "right" (for connected group layout)
 */
const toggleVariants = cva(
  "inline-flex cursor-pointer items-center justify-center rounded-lg typo-paragraph-sm-semibold text-foreground [&_svg]:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg:not([class*='size-'])]:size-md",
  {
    variants: {
      variant: {
        default:
          "bg-ghost hover:bg-ghost-hover data-[state=on]:bg-ghost-hover",
        outline:
          "border border-border bg-transparent hover:bg-outline-hover data-[state=on]:bg-outline-hover",
      },
      size: {
        lg:  "h-size-lg px-sm min-w-size-lg gap-xs",
        md:  "h-size-md px-xs min-w-size-md gap-xs",
        sm:  "h-size-sm px-2xs min-w-size-sm gap-2xs",
        xs:  "h-size-xxs px-3xs min-w-size-xxs rounded-sm gap-3xs typo-paragraph-xs-semibold",
      },
      position: {
        single: "",
        left:   "rounded-r-none",
        middle: "rounded-none",
        right:  "rounded-l-none",
      },
    },
    defaultVariants: {
      variant:  "default",
      size:     "md",
      position: "single",
    },
  }
)

function Toggle({
  className,
  variant,
  size,
  position,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, position, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
