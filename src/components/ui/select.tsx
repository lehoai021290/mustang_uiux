import * as React from "react"
import * as SelectPrimitive from "@radix-ui/react-select"
import { cva, type VariantProps } from "class-variance-authority"
import { Check, ChevronDown, ChevronUp, X } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * SprouX Select
 *
 * Figma: [SprouX - DS] Foundation & Component (node 16:1732)
 *
 * Sizes:  lg (40px) | md (36px) | sm (32px) | xs (24px)
 * States: default | focus | error (aria-invalid) | error+focus | disabled
 *
 * SelectTrigger props (Figma):
 *   leftDecoration — icon/avatar/checkbox slot on left (Figma showDecoration)
 *   lines          — "1-line" | "2-lines" trigger text wrapping
 *   onClear        — shows X button to clear selection (Figma SelectRightDecoration variant=clear)
 *
 * Sub-components:
 *   FilterItem — SelectItem with check indicator on LEFT (Figma FilterItem)
 */

const Select = SelectPrimitive.Root
const SelectGroup = SelectPrimitive.Group
const SelectValue = SelectPrimitive.Value

const selectTriggerVariants = cva(
  "flex w-full items-center justify-between rounded-lg border border-border bg-input typo-paragraph-sm text-foreground transition-colors focus:outline-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-muted-foreground aria-invalid:border-destructive-border aria-invalid:focus-visible:ring-ring-error",
  {
    variants: {
      size: {
        lg:  "h-size-lg pl-md pr-xs gap-sm",
        md:  "h-size-md pl-sm pr-xs gap-xs",
        sm:  "h-size-sm px-xs gap-2xs",
        xs:  "h-size-xxs px-2xs gap-3xs",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
)

function SelectTrigger({
  className,
  size,
  lines = "1-line",
  leftDecoration,
  onClear,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> &
  VariantProps<typeof selectTriggerVariants> & {
    lines?: "1-line" | "2-lines"
    leftDecoration?: React.ReactNode
    onClear?: () => void
  }) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        selectTriggerVariants({ size }),
        lines === "1-line" ? "[&>span]:line-clamp-1" : "[&>span]:line-clamp-2 h-auto min-h-size-md",
        className
      )}
      {...props}
    >
      {/* Figma showDecoration — icon/avatar slot on left */}
      {leftDecoration && (
        <span
          data-slot="select-left-decoration"
          className="flex items-center justify-center p-[2px] shrink-0"
        >
          {leftDecoration}
        </span>
      )}

      {children}

      {/* Figma SelectRightDecoration variant=clear — X button */}
      {onClear && (
        <span
          role="button"
          tabIndex={0}
          data-slot="select-clear"
          onClick={(e) => { e.stopPropagation(); onClear() }}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.stopPropagation(); onClear() } }}
          className="flex items-center justify-center size-md shrink-0 rounded-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          aria-label="Clear selection"
        >
          <X className="size-md" />
        </span>
      )}

      <SelectPrimitive.Icon asChild>
        <ChevronDown className="size-md text-muted-foreground shrink-0" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position = "popper",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        className={cn(
          "relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-lg border border-border bg-card text-foreground shadow-md",
          position === "popper" &&
            "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
          className
        )}
        position={position}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn(
            "p-3xs",
            position === "popper" &&
              "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]"
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn(
        "min-h-[32px] flex items-center px-xs py-2xs typo-paragraph-xs text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default select-none items-center rounded-md py-2xs pl-xs pr-2xl typo-paragraph-sm outline-none transition-colors focus:bg-accent focus:text-foreground data-[state=checked]:bg-accent-selected data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      <span className="absolute right-xs flex size-3.5 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check className="size-md" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

/**
 * FilterItem — SelectItem with check indicator on LEFT.
 * Figma: FilterItem — checkbox/radio inside dropdown for filter-style selects.
 */
function FilterItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="filter-item"
      className={cn(
        "relative flex w-full cursor-default select-none items-center rounded-md py-2xs px-xs typo-paragraph-sm outline-none transition-colors focus:bg-muted focus:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      {/* Check on LEFT — Figma FilterItem pattern */}
      <span className="mr-xs flex size-md items-center justify-center shrink-0">
        <SelectPrimitive.ItemIndicator>
          <Check className="size-md" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn("flex cursor-default items-center justify-center py-3xs", className)}
      {...props}
    >
      <ChevronUp className="size-md" />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn("flex cursor-default items-center justify-center py-3xs", className)}
      {...props}
    >
      <ChevronDown className="size-md" />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  FilterItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  selectTriggerVariants,
}
