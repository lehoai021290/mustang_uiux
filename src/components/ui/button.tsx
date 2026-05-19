import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "@radix-ui/react-slot"

import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"

/**
 * SprouX Button
 *
 * Figma: [SprouX - DS] Foundation & Component (node 9:1071)
 *
 * Figma Variant Properties:
 *   Variant:    Primary | Secondary | Outline | Ghost | Ghost Muted | Destructive | Destructive Secondary
 *   Size:       Large (40px) | Regular (36px) | Small (32px) | Mini (24px)
 *   State:      Default | Hover & Active | Focus | Disabled
 *   Loading:    true | false
 *
 * Code Variant Mapping:
 *   default → Primary, secondary → Secondary, outline → Outline,
 *   ghost → Ghost, ghost-muted → Ghost Muted,
 *   destructive → Destructive, destructive-secondary → Destructive Secondary
 *
 * Code Size Mapping:
 *   lg → Large (40px), md → Regular (36px), sm → Small (32px), xs → Mini (24px)
 *   icon-lg / icon / icon-sm / icon-xs → Icon Button variants
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover focus-visible:shadow-focus-ring",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary-hover active:bg-secondary-hover focus-visible:bg-secondary-hover focus-visible:shadow-focus-ring",
        outline:
          "border border-border dark:border-border-strong bg-outline text-foreground hover:bg-outline-hover active:bg-outline-hover focus-visible:shadow-focus-ring focus-visible:border-border-strong",
        ghost:
          "bg-ghost text-ghost-foreground hover:bg-ghost-hover hover:text-foreground active:bg-ghost-hover active:text-foreground focus-visible:shadow-focus-ring",
        "ghost-muted":
          "bg-ghost text-ghost-foreground hover:bg-ghost-hover hover:text-foreground active:bg-ghost-hover active:text-foreground focus-visible:shadow-focus-ring",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive active:bg-destructive focus-visible:shadow-focus-ring-error",
        "destructive-secondary":
          "bg-destructive-subtle text-destructive-subtle-foreground border border-destructive-border hover:bg-destructive-subtle active:bg-destructive-subtle focus-visible:shadow-focus-ring-error",
      },
      size: {
        lg:      "h-size-lg px-xl py-0 gap-xs typo-paragraph-sm-semibold [&_svg:not([class*='size-'])]:size-md",
        md:      "h-size-md px-md py-0 gap-xs typo-paragraph-sm-semibold [&_svg:not([class*='size-'])]:size-md",
        sm:      "h-size-sm px-sm py-0 gap-2xs typo-paragraph-sm-semibold [&_svg:not([class*='size-'])]:size-md",
        xs:      "h-size-xxs px-xs py-0 gap-2xs typo-paragraph-xs-semibold [&_svg:not([class*='size-'])]:size-md",
        /* ── Icon Button sizes (Figma: 4838:17100) ── */
        icon:    "size-size-md p-0 gap-0 [&_svg:not([class*='size-'])]:size-lg",
        "icon-lg": "size-size-lg p-0 gap-0 [&_svg:not([class*='size-'])]:size-lg",
        "icon-sm": "size-size-sm p-0 gap-0 [&_svg:not([class*='size-'])]:size-[18px]",
        "icon-xs": "size-size-xxs p-0 gap-0 !rounded-sm [&_svg:not([class*='size-'])]:size-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size:    "md",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  loadingText,
  children,
  disabled,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
    loadingText?: string
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      {...props}
    >
      {loading && !asChild ? (
        <>
          <Spinner size="sm" />
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </Comp>
  )
}

/**
 * SprouX Icon Button
 *
 * Figma: [SprouX - DS] Foundation & Component (node 4838:17100)
 *
 * Figma Variant Properties:
 *   Variant:    Primary | Secondary | Outline | Ghost | Ghost Muted | Destructive
 *   Size:       Large (40×40) | Regular (36×36) | Small (32×32) | Mini (24×24)
 *   Roundness:  Default (r=8, r=4 for Mini) | Round (rounded-full)
 *
 * Usage: <IconButton variant="outline" size="sm"><ChevronLeft /></IconButton>
 *        <IconButton variant="secondary" round><Search /></IconButton>
 */
type IconButtonSize = "lg" | "md" | "sm" | "xs"

const iconSizeMap: Record<IconButtonSize, ButtonProps["size"]> = {
  lg:  "icon-lg",
  md:  "icon",
  sm:  "icon-sm",
  xs:  "icon-xs",
}

function IconButton({
  size = "md",
  round = false,
  variant,
  className,
  ...props
}: Omit<ButtonProps, "size" | "asChild"> & {
  size?: IconButtonSize
  round?: boolean
}) {
  return (
    <Button
      data-slot="icon-button"
      variant={variant}
      size={iconSizeMap[size]}
      className={cn(
        variant === "secondary" && "focus-visible:!bg-secondary",
        round && "!rounded-full",
        className
      )}
      {...props}
    />
  )
}

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
    loadingText?: string
  }

export { Button, IconButton, buttonVariants, type ButtonProps }
