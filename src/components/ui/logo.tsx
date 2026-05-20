import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import logoMark from "@/assets/logos/sproux-mark.png"

/**
 * SprouX Logo
 *
 * Figma: LogoSprouX (3957:4093) — 3 variants
 *   - horizontal: mark + wordmark side-by-side (108×24)
 *   - vertical:   mark on top + wordmark below (56×42)
 *   - logo-only:  mark alone (24×24)
 *
 * Wordmark uses Zalando Sans Expanded font (loaded via Google Fonts in
 * `index.css`). Default sizes match Figma — override scale via className.
 *
 * Always use as-is: no recoloring, stretching, or effects. Maintain at
 * least 8px clear space (`p-xs`) around the logo.
 */

const logoVariants = cva("inline-flex shrink-0 select-none", {
  variants: {
    variant: {
      horizontal: "items-center gap-2xs",
      vertical: "flex-col items-center gap-3xs",
      "logo-only": "items-center",
    },
  },
  defaultVariants: { variant: "horizontal" },
})

type LogoProps = React.ComponentProps<"div"> &
  VariantProps<typeof logoVariants> & {
    /** Override accessibility label. Defaults to "SprouX". */
    alt?: string
  }

function Logo({ className, variant, alt = "SprouX", ...props }: LogoProps) {
  const v = variant ?? "horizontal"

  // Figma spec: mark is 24×24 in every variant (size-xxs token).
  // Wordmark sizes are brand-locked from Figma — no design-system typo style
  // exists for them, so arbitrary values are intentional here.
  const wordmarkClass =
    v === "vertical"
      ? "font-logo font-medium text-[13.1px] leading-[16px] tracking-[-0.262px] text-foreground"
      : "font-logo font-medium text-[19px] leading-[26.864px] tracking-[-0.38px] text-foreground"

  return (
    <div
      data-slot="logo"
      data-variant={v}
      role="img"
      aria-label={alt}
      className={cn(logoVariants({ variant: v }), className)}
      {...props}
    >
      <img
        src={logoMark}
        alt=""
        aria-hidden="true"
        className="block object-contain shrink-0 size-xl"
      />
      {v !== "logo-only" && (
        <span className={wordmarkClass}>SprouX</span>
      )}
    </div>
  )
}

export { Logo, logoVariants, type LogoProps }
