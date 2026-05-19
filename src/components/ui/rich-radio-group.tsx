import * as React from "react"
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

/**
 * Internal radio indicator helper used by both RichRadioGroupItem and RichRadioGroupAdvancedItem.
 * Renders a circle with a dot inside, controlled by RadioGroupPrimitive.Indicator.
 */
function RadioIndicator() {
  return (
    <div className="relative size-md shrink-0 rounded-full border border-border-strong bg-input flex items-center justify-center group-disabled:opacity-50">
      <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
        <div className="size-xs rounded-full bg-primary" />
      </RadioGroupPrimitive.Indicator>
    </div>
  )
}

/**
 * RichRadioGroupItem — Card-style radio option.
 *
 * Figma: [SprouX - DS] Foundation & Component — Rich Radio Group Item (node 19:5987)
 *
 * @param label      - Card title text
 * @param description - Secondary text below title
 * @param badge      - Badge text (emphasis variant, shown in title row or next to radio when flipped)
 * @param icon       - Icon decoration displayed in a 36px circle on the right
 * @param flipped    - When true, radio indicator moves to the right side (default: left)
 */
function RichRadioGroupItem({
  className,
  label,
  description,
  badge,
  icon,
  flipped = false,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> & {
  label: string
  description?: string
  badge?: string
  icon?: React.ReactNode
  flipped?: boolean
}) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="rich-radio-group-item"
      className={cn(
        "group flex items-start gap-xs px-sm py-xs w-full rounded-xl border border-border bg-card cursor-pointer text-left",
        "data-[state=checked]:border-border-strong",
        "hover:shadow-[0px_0px_0px_3px_var(--ring)]",
        "focus-visible:outline-none focus-visible:shadow-[0px_0px_0px_3px_var(--ring)]",
        "disabled:bg-muted disabled:cursor-not-allowed",
        className
      )}
      {...props}
    >
      {/* Not flipped: [radio aligner][content][icon?] */}
      {/* Flipped:     [content][badge+radio aligner][icon?] */}

      {!flipped && (
        <div className="shrink-0 flex items-center h-lg">
          <RadioIndicator />
        </div>
      )}

      <div className="flex-1 min-w-0 space-y-[2px]">
        <div className="flex items-center gap-2xs">
          <span className="typo-paragraph-base-semibold text-foreground flex-1 min-w-0">{label}</span>
          {badge && !flipped && (
            <Badge variant="emphasis" size="sm" className="shrink-0">{badge}</Badge>
          )}
        </div>
        {description && (
          <p className="typo-paragraph-xs text-muted-foreground">{description}</p>
        )}
      </div>

      {flipped && (
        <div className="shrink-0 flex items-center h-lg gap-2xs">
          {badge && (
            <Badge variant="emphasis" size="sm" className="shrink-0">{badge}</Badge>
          )}
          <RadioIndicator />
        </div>
      )}

      {icon && (
        <div className="shrink-0 flex items-center justify-center size-[36px] rounded-full border border-border">
          {icon}
        </div>
      )}
    </RadioGroupPrimitive.Item>
  )
}

/**
 * RichRadioGroupAdvancedItem — Large card with slot content.
 *
 * Figma: [SprouX - DS] Foundation & Component — Rich Radio Group Advanced Item (node 2786:58204)
 *
 * @param title       - Card title text
 * @param description - Description (md size only)
 * @param recommended - Show "Recommended" emphasis badge (md size only)
 * @param size        - Card layout size: "md" (default) | "lg"
 * @param icon        - Icon on left (lg size only, 20px)
 * @param children    - Body slot content (md size only)
 */
function RichRadioGroupAdvancedItem({
  className,
  title,
  description,
  recommended,
  size = "md",
  icon,
  children,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> & {
  title: string
  description?: string
  recommended?: boolean
  size?: "md" | "lg"
  icon?: React.ReactNode
  children?: React.ReactNode
}) {
  if (size === "lg") {
    return (
      <RadioGroupPrimitive.Item
        data-slot="rich-radio-group-advanced-item"
        data-size="lg"
        className={cn(
          "group flex gap-xs px-md py-sm w-full rounded-xl border border-border bg-card cursor-pointer text-left items-start",
          "data-[state=checked]:border-border-strong",
          "hover:shadow-[0px_0px_0px_3px_var(--ring)]",
          "focus-visible:outline-none focus-visible:shadow-[0px_0px_0px_3px_var(--ring)]",
          "disabled:bg-muted disabled:cursor-not-allowed",
          className
        )}
        {...props}
      >
        {icon && (
          <div className="shrink-0 size-lg flex items-center justify-center overflow-clip">
            {icon}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-sm">
            <span className="typo-paragraph-sm text-foreground flex-1">{title}</span>
            <RadioIndicator />
          </div>
        </div>
      </RadioGroupPrimitive.Item>
    )
  }

  // size === "md"
  return (
    <RadioGroupPrimitive.Item
      data-slot="rich-radio-group-advanced-item"
      data-size="md"
      className={cn(
        "group flex flex-col gap-sm p-md w-full rounded-xl border border-border bg-card cursor-pointer text-left",
        "data-[state=checked]:border-border-strong",
        "hover:shadow-[0px_0px_0px_3px_var(--ring)]",
        "focus-visible:outline-none focus-visible:shadow-[0px_0px_0px_3px_var(--ring)]",
        "disabled:bg-muted disabled:cursor-not-allowed",
        className
      )}
      {...props}
    >
      <div className="space-y-3xs">
        <div className="flex items-center gap-sm h-xl">
          <span className="typo-paragraph-base-semibold text-foreground flex-1">{title}</span>
          {recommended && (
            <Badge variant="emphasis" className="shrink-0">Recommended</Badge>
          )}
          <RadioIndicator />
        </div>
        {description && (
          <p className="typo-paragraph-sm text-foreground-subtle">{description}</p>
        )}
      </div>
      {children}
    </RadioGroupPrimitive.Item>
  )
}

export { RichRadioGroupItem, RichRadioGroupAdvancedItem }
