import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * SprouX Spinner
 *
 * Figma: [SprouX - DS] Foundation & Component (node 757:154511)
 *
 * Loading indicator with animated rotation.
 * Sizes:    sm (16px) | md (24px) | lg (32px)
 * Variants: default | mirrored (arc rotated 180° — used for paired dual-spinner UIs)
 */
const spinnerVariants = cva(
  "animate-spin text-foreground",
  {
    variants: {
      size: {
        sm: "size-md",
        md: "size-xl",
        lg: "size-2xl",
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
  variant = "default",
  ...props
}: React.ComponentProps<"svg"> & VariantProps<typeof spinnerVariants> & {
  variant?: "default" | "mirrored"
}) {
  return (
    <svg
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      className={cn(
        spinnerVariants({ size }),
        variant === "mirrored" && "rotate-180 -scale-y-100",
        className
      )}
      {...props}
    >
      {/* Track: full circle, 25% opacity — innerRadius/outerRadius = 8/12 = 0.667 */}
      <circle
        className="opacity-25"
        cx="12" cy="12" r="10"
        stroke="currentColor" strokeWidth="4"
      />
      {/* Arc: 131.4° span, 75% opacity, starts at 12 o'clock */}
      <circle
        className="opacity-75"
        cx="12" cy="12" r="10"
        stroke="currentColor" strokeWidth="4"
        strokeDasharray="22.92 39.91"
        strokeDashoffset="15.71"
        strokeLinecap="round"
      />
    </svg>
  )
}

export { Spinner, spinnerVariants }
