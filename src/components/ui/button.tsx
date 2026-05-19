import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "@radix-ui/react-slot"

import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"

/**
 * SprouX Button
 *
 * Figma: [SprouX - DS] Foundation & Component (node 9:1071)
 * Shadcn: @shadcn/button (Slot pattern + CVA)
 *
 * Figma Variant Properties:
 *   variant:    default | secondary | outline | ghost | ghost-muted | destructive | destructive-secondary
 *   size:       lg | md | sm | xs                                  (lg=40, md=36, sm=32, xs=24)
 *   state:      default | hover-active | focus | disabled          (CSS pseudo + disabled prop)
 *   status:     default | disabled | loading                       (prop-driven: disabled / loading)
 *   showLeftIcon / showRightIcon: boolean (instance swap)
 *
 * Code values match Figma 1:1 (variant, size, state).
 *
 * Merged specs (Shadcn structure + Figma tokens):
 *   Container: rounded-lg (8px), gap-xs (8px) or gap-2xs (6px)
 *   Text:      typo-paragraph-sm-semibold (14/20 ls:0.07) for lg/md/sm
 *              typo-paragraph-xs-semibold (12/16 ls:0.18) for xs
 *   Icon:      size-md (16px) all sizes
 *   Disabled:  opacity-50
 *
 * Loading state (Figma: Loading Button 11:1126):
 *   loading:     boolean — renders Spinner before label, disables button, sets aria-busy
 *   loadingText: ReactNode — optional label override while loading (defaults to children)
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
          "border border-border bg-outline text-foreground hover:bg-outline-hover active:bg-outline-hover focus-visible:shadow-focus-ring focus-visible:border-border-strong",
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
        lg: "h-size-lg px-xl py-0 gap-xs typo-paragraph-sm-semibold [&_svg:not([class*='size-'])]:size-md",
        md: "h-size-md px-md py-0 gap-xs typo-paragraph-sm-semibold [&_svg:not([class*='size-'])]:size-md",
        sm: "h-size-sm px-sm py-0 gap-2xs typo-paragraph-sm-semibold [&_svg:not([class*='size-'])]:size-md",
        xs: "h-size-xxs px-xs py-0 gap-2xs typo-paragraph-xs-semibold [&_svg:not([class*='size-'])]:size-md",
        /* ── Icon Button sizes (Figma: 4838:17100)
              md=36×36 icon=20, lg=40×40 icon=20,
              sm=32×32 icon=18, xs=24×24 r=4 icon=16
              All: p=0 gap=0 (icon centered by flexbox) ── */
        "icon-md": "size-size-md p-0 gap-0 [&_svg:not([class*='size-'])]:size-lg",
        "icon-lg": "size-size-lg p-0 gap-0 [&_svg:not([class*='size-'])]:size-lg",
        "icon-sm": "size-size-sm p-0 gap-0 [&_svg:not([class*='size-'])]:size-[18px]",
        "icon-xs": "size-size-xxs p-0 gap-0 !rounded-sm [&_svg:not([class*='size-'])]:size-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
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
  disabled,
  children,
  ...props
}: ButtonProps) {
  // asChild + loading is unsupported (Slot requires single child).
  // Fall back to native button when both are set so the spinner can render.
  const Comp = asChild && !loading ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={loading || disabled}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading ? (
        <>
          <Spinner className="size-md text-current" aria-hidden="true" />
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
 * Figma Variant Properties (1:1 với code):
 *   variant:    default | secondary | outline | ghost | ghost-muted | destructive
 *   size:       lg | md | sm | xs                          (40 / 36 / 32 / 24)
 *   roundness:  default | round                            (r=8/4 vs rounded-full)
 *   state:      default | hover-active | focus | disabled  (CSS pseudo + disabled prop)
 *   icon:       instance swap (⮑ Left icon)
 *
 * Dimensions & padding per size:
 *   lg: 40×40, pad=10, icon=20×20, r=8
 *   md: 36×36, pad=8,  icon=20×20, r=8
 *   sm: 32×32, pad=7,  icon=18×18, r=8
 *   xs: 24×24, pad=4,  icon=16×16, r=4
 *
 * Usage: <IconButton variant="outline" size="sm"><ChevronLeft /></IconButton>
 *        <IconButton variant="ghost"><X /></IconButton>
 *        <IconButton variant="secondary" round><Search /></IconButton>
 */
type IconButtonSize = "lg" | "md" | "sm" | "xs"

const iconSizeMap: Record<IconButtonSize, ButtonProps["size"]> = {
  lg: "icon-lg",
  md: "icon-md",
  sm: "icon-sm",
  xs: "icon-xs",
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
        // IconButton Secondary Focus: Figma uses base bg (no hover bg), unlike Button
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
    /** Renders a Spinner before the label, disables the button, and sets aria-busy. */
    loading?: boolean
    /** Optional label override while loading. Defaults to `children`. */
    loadingText?: React.ReactNode
  }

export { Button, IconButton, buttonVariants, type ButtonProps }
