import * as React from "react"

import { cn } from "@/lib/utils"
import { Illustration, type IllustrationName } from "@/components/ui/illustration"

/**
 * SprouX Result
 *
 * Figma: Result (node 3796:2941) — 2×2 variants: `showAction` × `showSlot`.
 *
 * Outcome screen for completed async flows (success / error). Compose pieces
 * to mirror Figma boolean props:
 *   - `<ResultSlot>` present → `showSlot=true`
 *   - `<ResultActions>` present → `showAction=true`
 *
 * Variant (success / error / etc.) is driven by the `<ResultIcon name>` prop,
 * which maps to a SprouX Illustration. Default success illustration: `launched`.
 *
 * Composition (mirrors Figma):
 *   Result (root) — flex flex-col, gap-2xl, pb-md, items-center, max-w 432
 *     ├─ ResultBody — flex flex-col, gap-md, items-center
 *     │   ├─ ResultIcon — 160×160 illustration
 *     │   └─ ResultContent — flex flex-col, gap-xs, text-center
 *     │       ├─ ResultTitle       — typo-heading-3
 *     │       └─ ResultDescription — typo-paragraph-sm, text-muted-foreground
 *     ├─ ResultSlot (optional)    — full-width dashed card, h-[180px], p-md, rounded-3xs
 *     └─ ResultActions (optional) — flex flex-col, gap-md, items-center (Figma: 1 button)
 */

function Result({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="result"
      className={cn(
        "flex flex-col gap-2xl pb-md items-center w-full max-w-[432px]",
        className,
      )}
      {...props}
    />
  )
}

function ResultBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="result-body"
      className={cn("flex flex-col gap-md items-center w-full", className)}
      {...props}
    />
  )
}

type ResultIconProps = {
  name?: IllustrationName
  className?: string
  alt?: string
}

function ResultIcon({ name = "launched", className, alt }: ResultIconProps) {
  return (
    <Illustration
      name={name}
      alt={alt}
      className={cn("size-[160px]", className)}
    />
  )
}

function ResultContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="result-content"
      className={cn(
        "flex flex-col gap-xs items-center text-center w-full",
        className,
      )}
      {...props}
    />
  )
}

function ResultTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="result-title"
      className={cn("typo-heading-3 text-foreground mb-0 w-full", className)}
      {...props}
    />
  )
}

function ResultDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="result-description"
      className={cn(
        "typo-paragraph-sm text-muted-foreground mb-0 w-full",
        className,
      )}
      {...props}
    />
  )
}

function ResultSlot({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="result-slot"
      className={cn(
        "flex items-center justify-center w-full h-[180px] p-md rounded-3xs border border-dashed border-border",
        className,
      )}
      {...props}
    />
  )
}

function ResultActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="result-actions"
      className={cn("flex flex-col items-center gap-md w-full", className)}
      {...props}
    />
  )
}

export {
  Result,
  ResultBody,
  ResultIcon,
  ResultContent,
  ResultTitle,
  ResultDescription,
  ResultSlot,
  ResultActions,
  type ResultIconProps,
}
