import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * SprouX Skeleton
 *
 * Figma: [SprouX - DS] Foundation & Component
 *
 * Loading placeholder with shimmer animation.
 * variant="rectangle" (default) — rounded-lg for text/card placeholders
 * variant="circle"              — rounded-full for avatar placeholders
 */
const skeletonVariants = cva("animate-pulse bg-muted", {
  variants: {
    variant: {
      rectangle: "rounded-lg",
      circle:    "rounded-full",
    },
  },
  defaultVariants: {
    variant: "rectangle",
  },
})

function Skeleton({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof skeletonVariants>) {
  return (
    <div
      data-slot="skeleton"
      className={cn(skeletonVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Skeleton, skeletonVariants }
