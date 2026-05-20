import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { CircleDashed } from "lucide-react"

import { cn } from "@/lib/utils"
import illustEmpty from "@/assets/illustrations/empty.svg"

/**
 * SprouX Empty
 *
 * Figma:
 *   - Empty (node 3084:698)
 *   - EmptyDecorative (node 3085:927)
 *
 * Composable empty-state block for lists, tables, and sections with no content.
 * Mirrors Figma boolean properties (`showTitle`, `showSubtitle`, `showAction`,
 * `showDecoration`, `showTwoButton`) via composition: omit `<EmptyTitle>` /
 * `<EmptyDescription>` / `<EmptyDecorative>` / `<EmptyActions>` slots to hide.
 *
 * Layout (matches Figma):
 *   Empty (root) — flex flex-col, gap-md (16px), p-2xl (32px), w-[311px]
 *     ├─ EmptyDecorative — size depends on `variant`
 *     ├─ EmptyContent    — flex flex-col, gap-3xs (4px), w-full, text-center
 *     │    ├─ EmptyTitle       — typo-paragraph-base-semibold
 *     │    └─ EmptyDescription — typo-paragraph-sm, text-muted-foreground
 *     └─ EmptyActions    — flex gap-xs (8px), items-start
 */

function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex flex-col gap-md p-2xl items-center w-full max-w-[311px]",
        className,
      )}
      {...props}
    />
  )
}

const emptyDecorativeVariants = cva(
  "relative flex shrink-0",
  {
    variants: {
      variant: {
        illustration: "items-center justify-center rounded-full size-[120px]",
        "avatar-stack": "items-start",
        icon: "items-center justify-center rounded-full border border-border size-[36px] p-xs",
      },
    },
    defaultVariants: { variant: "illustration" },
  },
)

type EmptyDecorativeProps = React.ComponentProps<"div"> &
  VariantProps<typeof emptyDecorativeVariants>

/**
 * Decorative visual element shown above the empty title/description.
 *
 * Variants (match Figma `value` prop):
 *   - `illustration` (default): 120×120 circle. Renders `empty.svg` by default,
 *     pass children to provide a custom illustration.
 *   - `avatar-stack`: For collaborative/social empty states. Pass an
 *     `AvatarStack` (or stacked `Avatar`s) as children.
 *   - `icon`: 36×36 bordered circle with 16×16 icon. Renders `CircleDashed`
 *     by default — pass children to override.
 */
function EmptyDecorative({
  className,
  variant,
  children,
  ...props
}: EmptyDecorativeProps) {
  const v = variant ?? "illustration"
  const defaultContent =
    v === "icon" ? (
      <CircleDashed className="size-md text-muted-foreground" aria-hidden="true" />
    ) : v === "illustration" ? (
      <img
        src={illustEmpty}
        alt=""
        aria-hidden="true"
        className="block size-full object-contain"
      />
    ) : null

  const hasCustomChildren = React.Children.toArray(children).length > 0
  return (
    <div
      data-slot="empty-decorative"
      data-variant={v}
      className={cn(emptyDecorativeVariants({ variant: v }), className)}
      {...props}
    >
      {hasCustomChildren ? children : defaultContent}
    </div>
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex flex-col gap-3xs items-start w-full text-center",
        className,
      )}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-title"
      className={cn(
        "typo-paragraph-base-semibold text-foreground mb-0 w-full",
        className,
      )}
      {...props}
    />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn(
        "typo-paragraph-sm text-muted-foreground mb-0 w-full",
        className,
      )}
      {...props}
    />
  )
}

function EmptyActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-actions"
      className={cn("flex gap-xs items-start", className)}
      {...props}
    />
  )
}

export {
  Empty,
  EmptyDecorative,
  EmptyContent,
  EmptyTitle,
  EmptyDescription,
  EmptyActions,
  emptyDecorativeVariants,
  type EmptyDecorativeProps,
}
