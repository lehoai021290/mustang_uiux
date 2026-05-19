import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

/**
 * Internal checkbox indicator helper used by both RichCheckboxGroupItem and RichCheckboxGroupAdvancedItem.
 * Renders a square with a check inside, controlled by CheckboxPrimitive.Indicator.
 * Relies on the `group` class placed on the parent CheckboxPrimitive.Root.
 */
function CheckboxIndicator() {
  return (
    <div className="relative size-md shrink-0 rounded-sm border border-border-strong bg-input flex items-center justify-center
      group-data-[state=checked]:bg-primary group-data-[state=checked]:border-primary group-data-[state=checked]:text-primary-foreground
      group-disabled:opacity-50">
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
        <Check className="size-3.5" />
      </CheckboxPrimitive.Indicator>
    </div>
  )
}

/**
 * RichCheckboxGroupItem — Card-style checkbox option.
 *
 * Figma: [SprouX - DS] Foundation & Component — Rich Checkbox Group Item (node 19:6351)
 *
 * @param label       - Card label text
 * @param description - Secondary text below label (Figma: showLine2)
 * @param flipped     - When true, checkbox indicator moves to the right side (default: left)
 */
function RichCheckboxGroupItem({
  className,
  label,
  description,
  flipped = false,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & {
  label: string
  description?: string
  flipped?: boolean
}) {
  return (
    <CheckboxPrimitive.Root
      data-slot="rich-checkbox-group-item"
      className={cn(
        "group flex items-start gap-xs px-sm py-xs w-full rounded-[10px] border border-border bg-card cursor-pointer text-left",
        "hover:shadow-[0px_0px_0px_3px_var(--ring)]",
        "focus-visible:outline-none focus-visible:shadow-[0px_0px_0px_3px_var(--ring)]",
        "disabled:bg-muted disabled:cursor-not-allowed",
        flipped && "flex-row-reverse",
        className
      )}
      {...props}
    >
      {/* Checkbox aligner: self-stretch fills card height, items-center centers checkbox vertically */}
      <div className="shrink-0 self-stretch flex items-center pt-[2.5px]">
        <CheckboxIndicator />
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <span className="typo-paragraph-sm text-foreground-subtle flex-1 min-w-0">{label}</span>
        {description && (
          <span className="block typo-paragraph-xs text-muted-foreground">{description}</span>
        )}
      </div>
    </CheckboxPrimitive.Root>
  )
}

/**
 * RichCheckboxGroupAdvancedItem — Large card or compact row checkbox option with slot content.
 *
 * Figma: [SprouX - DS] Foundation & Component — Rich Checkbox Group Advanced Item (node 2748:542)
 *
 * @param title       - Card title text
 * @param description - Description text (regular size only)
 * @param recommended - Show "Recommended" emphasis badge (regular size only)
 * @param iconSize    - Card layout size: "regular" (default, large card) | "small" (compact row)
 * @param icon        - Icon slot — 48px for regular, 20px for small
 * @param meta        - Metadata row slot — the subtitle bullets row (regular size only)
 * @param children    - Body slot content (regular size only)
 */
function RichCheckboxGroupAdvancedItem({
  className,
  title,
  description,
  recommended,
  iconSize = "regular",
  icon,
  meta,
  children,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & {
  title: string
  description?: string
  recommended?: boolean
  iconSize?: "regular" | "small"
  icon?: React.ReactNode
  meta?: React.ReactNode
  children?: React.ReactNode
}) {
  if (iconSize === "small") {
    return (
      <CheckboxPrimitive.Root
        data-slot="rich-checkbox-group-advanced-item"
        data-icon-size="small"
        className={cn(
          "group flex gap-xs items-start px-md py-sm w-full rounded-xl border border-border bg-card cursor-pointer text-left",
          "data-[state=checked]:border-border-strong",
          "hover:shadow-[0px_0px_0px_3px_var(--ring)]",
          "focus-visible:outline-none focus-visible:shadow-[0px_0px_0px_3px_var(--ring)]",
          "disabled:bg-muted disabled:cursor-not-allowed",
          className
        )}
        {...props}
      >
        {icon && (
          <div className="shrink-0 size-lg overflow-clip flex items-center justify-center">
            {icon}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-sm">
            <span className="typo-paragraph-sm text-foreground flex-1">{title}</span>
            <CheckboxIndicator />
          </div>
        </div>
      </CheckboxPrimitive.Root>
    )
  }

  // iconSize === "regular"
  return (
    <CheckboxPrimitive.Root
      data-slot="rich-checkbox-group-advanced-item"
      data-icon-size="regular"
      className={cn(
        "group flex gap-sm items-start p-md w-full rounded-xl border border-border bg-card cursor-pointer text-left",
        "data-[state=checked]:border-border-strong",
        "hover:shadow-[0px_0px_0px_3px_var(--ring)]",
        "focus-visible:outline-none focus-visible:shadow-[0px_0px_0px_3px_var(--ring)]",
        "disabled:bg-muted disabled:cursor-not-allowed",
        className
      )}
      {...props}
    >
      {icon && (
        <div className="shrink-0 size-[48px] overflow-clip">
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0 flex flex-col gap-xs">
        <div className="space-y-3xs">
          <div className="flex items-center gap-sm h-xl">
            <span className="typo-paragraph-base-semibold text-foreground flex-1">{title}</span>
            {recommended && (
              <Badge variant="emphasis" className="shrink-0">Recommended</Badge>
            )}
            <CheckboxIndicator />
          </div>
          {meta && (
            <div className="typo-paragraph-sm text-foreground-subtle">
              {meta}
            </div>
          )}
        </div>
        {description && (
          <span className="block typo-paragraph-sm text-foreground-subtle">{description}</span>
        )}
        {children}
      </div>
    </CheckboxPrimitive.Root>
  )
}

export { RichCheckboxGroupItem, RichCheckboxGroupAdvancedItem }
