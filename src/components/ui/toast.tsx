import * as React from "react"
import { Toaster as Sonner } from "sonner"
import {
  CircleCheck,
  Info,
  OctagonX,
  TriangleAlert,
} from "lucide-react"
import { Spinner } from "@/components/ui/spinner"

/**
 * SprouX Toast
 *
 * Figma: [SprouX - DS] Foundation & Component — ToastContent node 139:11366
 *
 * Toast notifications via sonner library.
 * Place <Toaster /> at root, trigger with toast() function.
 *
 * Uses `unstyled` to strip all sonner defaults — SprouX tokens applied
 * entirely via classNames so real toast() output matches Explore Behavior.
 */

/** Shared class config — single source of truth for both Toaster and docs preview */
const toastClassNames = {
  toast:
    "group toast flex items-center gap-sm bg-card border border-border rounded-[var(--radius-xl)] p-md shadow-sm w-[356px]",
  title: "typo-paragraph-sm-semibold text-foreground",
  description: "typo-paragraph-sm text-muted-foreground mt-3xs",
  actionButton:
    "shrink-0 bg-secondary text-secondary-foreground typo-paragraph-xs rounded-lg px-xs py-3xs min-h-size-xxs cursor-pointer",
  cancelButton:
    "shrink-0 bg-muted text-muted-foreground typo-paragraph-xs rounded-lg px-xs py-3xs min-h-size-xxs border border-border cursor-pointer",
}

/** Shared icon map — single source of truth */
const toastIcons = {
  success: <CircleCheck className="size-xl text-success shrink-0" />,
  info: <Info className="size-xl text-emphasis shrink-0" />,
  warning: <TriangleAlert className="size-xl text-warning shrink-0" />,
  error: <OctagonX className="size-xl text-destructive shrink-0" />,
  loading: <Spinner size="default" className="text-muted-foreground shrink-0" />,
}

function Toaster(props: React.ComponentProps<typeof Sonner>) {
  return (
    <Sonner
      data-slot="sonner-toaster"
      className="toaster group"
      icons={toastIcons}
      toastOptions={{
        unstyled: true,
        classNames: toastClassNames,
      }}
      {...props}
    />
  )
}

export { Toaster, toastClassNames, toastIcons }
