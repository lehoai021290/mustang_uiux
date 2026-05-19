import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Info, CircleAlert, CircleCheck, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * SprouX Help Text
 *
 * Figma: [SprouX - DS] Foundation & Component (node 2169:5133)
 *
 * Hint, character limit, or validation message displayed below a form field.
 *
 * Figma Variant Properties (1:1 với code):
 *   variant:    default | error | success | warning | emphasis
 *   showIcon:   boolean (default true)
 *   icon:       instance swap — CHỈ apply khi variant=default
 *
 * Visual spec:
 *   - typo-paragraph-xs (12/16, ls 0.18)
 *   - Icon size-md (16px), gap 3xs (4px)
 *   - Per-variant fixed icon + text color (semantic):
 *     · default   → Info icon (swappable via `icon` prop) + foreground-subtle
 *     · error     → CircleAlert (fixed) + destructive-subtle-foreground
 *     · success   → CircleCheck (fixed) + success-subtle-foreground
 *     · warning   → TriangleAlert (fixed) + warning-subtle-foreground
 *     · emphasis  → Info (fixed) + emphasis-subtle-foreground
 *
 * Note: `icon` prop is ignored for error/success/warning/emphasis to keep semantic icon
 * consistency. Only `default` variant allows custom icon override.
 *
 * Inline links: pass `<a>` elements inside `children` — they auto-receive underline +
 * cursor-pointer + hover opacity + focus ring. Link color inherits from the variant's
 * text color (no need to manually style).
 *
 *   <HelpText>Read our <a href="/privacy">privacy policy</a></HelpText>
 *   <HelpText variant="error">Email taken — <a href="/login">sign in instead</a></HelpText>
 */
const helpTextVariants = cva(
  [
    "inline-flex items-start gap-3xs typo-paragraph-xs",
    "[&_svg]:size-md [&_svg]:shrink-0",
    // Inline link: underline + inherit variant color + hover feedback
    "[&_a]:underline [&_a]:underline-offset-2 [&_a]:cursor-pointer",
    "[&_a]:transition-opacity [&_a:hover]:opacity-80",
    "[&_a:focus-visible]:outline-none [&_a:focus-visible]:rounded-sm [&_a:focus-visible]:shadow-focus-ring",
  ],
  {
    variants: {
      variant: {
        default: "text-foreground-subtle",
        error: "text-destructive-subtle-foreground",
        success: "text-success-subtle-foreground",
        warning: "text-warning-subtle-foreground",
        emphasis: "text-emphasis-subtle-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

const fixedIcons = {
  error: CircleAlert,
  success: CircleCheck,
  warning: TriangleAlert,
  emphasis: Info,
} as const

type HelpTextProps = Omit<React.ComponentProps<"div">, "children"> &
  VariantProps<typeof helpTextVariants> & {
    /** Toggle icon visibility. */
    showIcon?: boolean
    /**
     * Optional icon override — ONLY applied when `variant="default"`.
     * Other variants use a fixed semantic icon and ignore this prop.
     */
    icon?: React.ReactNode
    children?: React.ReactNode
  }

function HelpText({
  className,
  variant = "default",
  showIcon = true,
  icon,
  children,
  ...props
}: HelpTextProps) {
  let iconNode: React.ReactNode = null
  if (showIcon) {
    if (variant === "default") {
      iconNode = icon ?? <Info />
    } else {
      const FixedIcon = fixedIcons[variant as keyof typeof fixedIcons]
      iconNode = <FixedIcon />
    }
  }

  return (
    <div
      data-slot="help-text"
      data-variant={variant}
      className={cn(helpTextVariants({ variant }), className)}
      {...props}
    >
      {iconNode}
      <span>{children}</span>
    </div>
  )
}

export { HelpText, helpTextVariants, type HelpTextProps }
