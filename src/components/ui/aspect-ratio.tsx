import * as React from "react"
import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio"

import { cn } from "@/lib/utils"

/**
 * SprouX Aspect Ratio
 *
 * Figma: [SprouX - DS] Foundation & Component (node 4796:36660)
 *
 * Props:
 *   ratio — number (e.g. 16/9) OR string preset ("16:9" | "4:3" | "1:1" | "3:4" | "9:16")
 * Children fill 100% with object-cover via overflow-hidden on container.
 */

const RATIO_PRESETS: Record<string, number> = {
  "16:9": 16 / 9,
  "4:3":  4 / 3,
  "1:1":  1,
  "3:4":  3 / 4,
  "9:16": 9 / 16,
}

function AspectRatio({
  ratio,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof AspectRatioPrimitive.Root>, "ratio"> & {
  ratio?: number | "16:9" | "4:3" | "1:1" | "3:4" | "9:16"
}) {
  const resolvedRatio =
    typeof ratio === "string" ? RATIO_PRESETS[ratio] : ratio

  return (
    <AspectRatioPrimitive.Root
      data-slot="aspect-ratio"
      ratio={resolvedRatio}
      className={cn("overflow-hidden", className)}
      {...props}
    >
      {children}
    </AspectRatioPrimitive.Root>
  )
}

export { AspectRatio }
