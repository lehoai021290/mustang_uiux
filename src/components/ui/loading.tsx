import * as React from "react"

import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"

/**
 * SprouX Loading
 *
 * Figma: Loading (node 3875:3608) — single `variant=loading`.
 *
 * Blocking loading state for async operations like payment processing, form
 * submission, or data sync. Pair with an overlay (`fixed inset-0`) when used
 * full-screen — the component itself stays layout-neutral.
 *
 * Composition (mirrors Figma):
 *   Loading (root) — flex flex-col, items-center, justify-center
 *     ├─ LoadingSpinner — flex, p-md, gap-3xs, items-center, justify-center
 *     │    (defaults to <Spinner size="md" /> if no children)
 *     └─ LoadingContent — flex flex-col, gap-3xs, items-start, text-center, px-md pb-md
 *          ├─ LoadingTitle       — typo-paragraph-base-semibold, text-foreground
 *          ├─ LoadingDescription — typo-paragraph-sm, text-muted-foreground (plain text)
 *          └─ LoadingSteps       — ul, flex flex-col, items-center, gap-3xs
 *                └─ LoadingStep — li, status: "done" (text-success + ✓) | "active" (text-foreground) | "pending" (text-muted-foreground)
 *
 * Use `LoadingDescription` for plain multi-line text. Use `LoadingSteps + LoadingStep`
 * for stateful progress where each step transitions done → active → pending.
 */

function Loading({
  className,
  fullscreen = false,
  ...props
}: React.ComponentProps<"div"> & {
  /** Render as a fixed full-screen overlay with backdrop. Default `false`. */
  fullscreen?: boolean
}) {
  return (
    <div
      data-slot="loading"
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center",
        fullscreen &&
          "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm",
        className,
      )}
      {...props}
    />
  )
}

function LoadingSpinner({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="loading-spinner"
      className={cn("flex items-center justify-center p-md gap-3xs", className)}
      {...props}
    >
      {children ?? <Spinner size="md" />}
    </div>
  )
}

function LoadingContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="loading-content"
      className={cn(
        "flex flex-col gap-3xs items-start text-center px-md pb-md",
        className,
      )}
      {...props}
    />
  )
}

function LoadingTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="loading-title"
      className={cn(
        "typo-paragraph-base-semibold text-foreground mb-0 w-full",
        className,
      )}
      {...props}
    />
  )
}

function LoadingDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="loading-description"
      className={cn(
        "typo-paragraph-sm text-muted-foreground mb-0 w-full whitespace-pre-line",
        className,
      )}
      {...props}
    />
  )
}

function LoadingSteps({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="loading-steps"
      className={cn("flex flex-col items-center gap-3xs w-full mb-0 list-none p-0", className)}
      {...props}
    />
  )
}

type LoadingStepStatus = "done" | "active" | "pending"

function LoadingStep({
  status = "pending",
  className,
  children,
  ...props
}: React.ComponentProps<"li"> & { status?: LoadingStepStatus }) {
  return (
    <li
      data-slot="loading-step"
      data-status={status}
      className={cn(
        "typo-paragraph-sm inline-flex items-center gap-3xs whitespace-nowrap",
        status === "done" && "text-success",
        status === "active" && "text-foreground",
        status === "pending" && "text-muted-foreground",
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      {status === "done" && <span aria-hidden="true">✓</span>}
    </li>
  )
}

export {
  Loading,
  LoadingSpinner,
  LoadingContent,
  LoadingTitle,
  LoadingDescription,
  LoadingSteps,
  LoadingStep,
  type LoadingStepStatus,
}
