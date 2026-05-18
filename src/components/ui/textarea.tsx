import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * SprouX Textarea
 *
 * Figma: [SprouX - DS] Foundation & Component (node 2256:175)
 *
 * States: default | focus | error (aria-invalid) | error+focus | disabled
 * Resize:  browser native handle removed (resize-none); custom 8×8 SVG icon
 *          at bottom-right per Figma "Resizable" element (node 2574:1806).
 */
function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <div className="relative w-full">
      <textarea
        data-slot="textarea"
        className={cn(
          "flex field-sizing-content min-h-[76px] w-full resize-none rounded-lg border border-border bg-input p-xs typo-paragraph-sm text-foreground selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:not-placeholder-shown:border-border-strong disabled:cursor-not-allowed disabled:opacity-30 aria-invalid:border-destructive-border aria-invalid:focus-visible:ring-ring-error aria-invalid:focus-visible:not-placeholder-shown:border-destructive-border",
          className
        )}
        {...props}
      />
      {/* Custom resize handle — 8×8px diagonal lines, bottom-right corner */}
      <div className="pointer-events-none absolute bottom-[4px] right-[4px] size-[8px] text-border-strong">
        <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M7 4L4 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M7 1L1 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  )
}

export { Textarea }
