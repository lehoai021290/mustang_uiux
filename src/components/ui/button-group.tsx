import * as React from "react"

import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"

/**
 * SprouX Button Group
 *
 * Figma: [SprouX - DS] Foundation & Component (node 784:82792, 784:87178)
 *
 * Two component sets on Figma:
 *   1. Button Group (784:82792) — text buttons with optional left/right icons
 *   2. Button Group Icon Button (784:87178) — icon-only buttons
 *
 * Figma "Button Group" properties (1:1 với code):
 *   variant:          outline | ghost
 *   size:             lg | md | sm                            (text buttons)
 *   position:         left | middle | right | single          → auto via CSS :first-child/:last-child
 *   state:            default | hover-active | focus | disabled  → native button states
 *   showLeftIcon:     boolean                                 → showLeftIcon
 *   showRightIcon:    boolean                                 → showRightIcon
 *   leftIcon:         instance swap                           → children ReactNode
 *   rightIcon:        instance swap                           → children ReactNode
 *
 * Figma "Button Group Icon Button" properties:
 *   variant:          outline | ghost
 *   size:             lg | md | sm                            (icon-only buttons)
 *   position:         left | middle | right | single          → auto via CSS
 *   state:            default | hover-active | focus | disabled
 *   icon:             instance swap                           → children (icon ReactNode)
 */

type ButtonGroupContextValue = {
  variant?: ButtonProps["variant"]
  size?: ButtonProps["size"]
}

const ButtonGroupContext = React.createContext<ButtonGroupContextValue>({})

function ButtonGroup({
  className,
  variant = "outline",
  size,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  variant?: ButtonProps["variant"]
  size?: ButtonProps["size"]
}) {
  return (
    <div
      role="group"
      data-slot="button-group"
      className={cn(
        "inline-flex flex-row",
        "[&>*:not(:first-child):not(:last-child)]:rounded-none",
        "[&>*:first-child]:rounded-r-none",
        "[&>*:last-child]:rounded-l-none",
        "[&>*:not(:first-child)]:border-l-0",
        className
      )}
      {...props}
    >
      <ButtonGroupContext.Provider value={{ variant, size }}>
        {children}
      </ButtonGroupContext.Provider>
    </div>
  )
}

function ButtonGroupItem({
  className,
  variant,
  size,
  ...props
}: ButtonProps) {
  const context = React.useContext(ButtonGroupContext)

  return (
    <Button
      data-slot="button-group-item"
      variant={variant || context.variant}
      size={size || context.size}
      className={cn(className)}
      {...props}
    />
  )
}

export { ButtonGroup, ButtonGroupItem, ButtonGroupContext }
