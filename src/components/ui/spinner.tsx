import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * SprouX Spinner
 *
 * Figma: [SprouX - DS] Foundation & Component (node 757:154511)
 *
 * Loading indicator with animated rotation. Values match Figma 1:1.
 *
 * Figma Variant Properties:
 *   variant: default | mirrored
 *   size:    sm (16px) | md (24px) | lg (32px)
 *
 * Visual: faded full-circle track (opacity 25%) + spinning arc (opacity 75%),
 * both using currentColor so the spinner inherits the parent's text color.
 */
const spinnerVariants = cva(
  "animate-spin text-foreground",
  {
    variants: {
      size: {
        sm: "size-md",   // 16px
        md: "size-xl",   // 24px
        lg: "size-2xl",  // 32px
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
)

function Spinner({
  className,
  size,
  ...props
}: React.ComponentProps<"svg"> & VariantProps<typeof spinnerVariants>) {
  return (
    <svg
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      className={cn(spinnerVariants({ size }), className)}
      {...props}
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  )
}

export { Spinner, spinnerVariants }
