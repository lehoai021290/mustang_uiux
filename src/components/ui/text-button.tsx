import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * SprouX Text Button
 *
 * Figma: [SprouX - DS] Foundation & Component (node 3010:49)
 *
 * Inline text button with optional left/right icons.
 * No background or padding — behaves like styled text.
 * Underline on hover, focus ring on focus.
 *
 * Variants:
 *   Type: primary | ghost
 *   Size: lg | md | xs
 */

const textButtonVariants = cva(
  "inline-flex items-center transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:bg-transparent disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 hover:underline",
  {
    variants: {
      variant: {
        primary:
          "text-brand-subtle-foreground [&_svg]:text-brand-subtle-foreground",
        ghost:
          "text-ghost-foreground [&_svg]:text-ghost-foreground hover:text-foreground hover:[&_svg]:text-foreground",
      },
      size: {
        lg: "gap-2xs typo-paragraph-base focus-visible:rounded-lg [&_svg:not([class*='size-'])]:size-md",
        md: "gap-3xs typo-paragraph-sm focus-visible:rounded-lg [&_svg:not([class*='size-'])]:size-md",
        xs: "gap-3xs typo-paragraph-xs focus-visible:rounded-sm [&_svg:not([class*='size-'])]:size-md",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

type TextButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof textButtonVariants> & {
    asChild?: boolean
  }

function TextButton({
  className,
  variant,
  size,
  asChild = false,
  children,
  ...props
}: TextButtonProps) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      data-slot="text-button"
      {...(!asChild && { type: "button" })}
      className={cn(textButtonVariants({ variant, size, className }))}
      {...props}
    >
      {children}
    </Comp>
  )
}

export { TextButton, textButtonVariants, type TextButtonProps }
