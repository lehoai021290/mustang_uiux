import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/**
 * SprouX Action Page
 *
 * Figma:
 *   - ActionPage (2584:4821) — 14 variants × showGhost × showButtonOutline × showButtonPrimary × breakpoint
 *
 * componentPropertyDefinitions (sync 1:1):
 *   showGhost          BOOLEAN   true / false  (default true)
 *   showButtonOutline  BOOLEAN   true / false  (default true)
 *   showButtonPrimary  BOOLEAN   true / false  (default true)
 *   breakpoint         VARIANT   desktop-tablet / mobile (default desktop-tablet)
 *
 * Valid combinations: 14 (NOT 16). Figma does NOT export the all-off variant
 * (showGhost=false × showButtonOutline=false × showButtonPrimary=false).
 * Component returns `null` if all three are false to enforce this constraint.
 *
 * Layout (Figma 1:1):
 *   desktop-tablet (768×72):  HORIZONTAL  pad-y 16 / pad-x 32, gap-xs (8)
 *     [Ghost (left)] ........... [Outline][Primary] (Right frame, MAX-aligned)
 *   mobile (375×168):  VERTICAL  pad 16, gap-xs (8)
 *     [Primary]  (full width 343)
 *     [Outline]  (full width 343)
 *     [Ghost]    (full width 343)
 *
 * All buttons: size=lg (40px tall), padding x-24 (px-xl).
 *
 * Composition:
 *
 *   // All 3 buttons (Figma default)
 *   <ActionPage onGhostClick={...} onOutlineClick={...} onPrimaryClick={...} />
 *
 *   // Commit pair (no Ghost)
 *   <ActionPage showGhost={false} outlineLabel="Save draft" primaryLabel="Publish" />
 *
 *   // Single primary CTA
 *   <ActionPage showGhost={false} showButtonOutline={false} primaryLabel="Continue" />
 *
 *   // Mobile stack (Primary on top, Ghost on bottom)
 *   <ActionPage breakpoint="mobile" />
 *
 *   // Custom button slots (full override)
 *   <ActionPage ghostSlot={<MyBackBtn />} primarySlot={<SubmitBtn loading />} />
 */

// ─── Variants ───────────────────────────────────────────────────────────────

// Bind to Foundation tokens:
//   desktop-tablet: pad-y md (16) / pad-x 2xl (32), gap-xs (8), horizontal
//   mobile:         pad md (16) all sides, gap-xs (8), vertical
const actionPageVariants = cva(
  "flex w-full bg-card",
  {
    variants: {
      breakpoint: {
        "desktop-tablet": "flex-row items-center py-md px-2xl gap-xs",
        mobile: "flex-col items-stretch p-md gap-xs",
      },
    },
    defaultVariants: { breakpoint: "desktop-tablet" },
  },
)

type ActionPageBreakpoint = "desktop-tablet" | "mobile"

type ActionPageProps = Omit<React.ComponentProps<"div">, "title"> &
  VariantProps<typeof actionPageVariants> & {
    /** Figma `showGhost` — render the left ghost button. */
    showGhost?: boolean
    /** Figma `showButtonOutline` — render the outline button. */
    showButtonOutline?: boolean
    /** Figma `showButtonPrimary` — render the primary button. */
    showButtonPrimary?: boolean
    /** Ghost button label. */
    ghostLabel?: string
    /** Outline button label. */
    outlineLabel?: string
    /** Primary button label. */
    primaryLabel?: string
    /** Ghost click handler. */
    onGhostClick?: () => void
    /** Outline click handler. */
    onOutlineClick?: () => void
    /** Primary click handler. */
    onPrimaryClick?: () => void
    /** Override the entire ghost button. */
    ghostSlot?: React.ReactNode
    /** Override the entire outline button. */
    outlineSlot?: React.ReactNode
    /** Override the entire primary button. */
    primarySlot?: React.ReactNode
  }

function ActionPage({
  className,
  breakpoint,
  showGhost = true,
  showButtonOutline = true,
  showButtonPrimary = true,
  ghostLabel = "Ghost",
  outlineLabel = "Outline",
  primaryLabel = "Primary",
  onGhostClick,
  onOutlineClick,
  onPrimaryClick,
  ghostSlot,
  outlineSlot,
  primarySlot,
  ...props
}: ActionPageProps) {
  const bp = breakpoint ?? "desktop-tablet"
  const isMobile = bp === "mobile"

  // Figma constraint: NO all-off variant exists in the 14 source-of-truth variants.
  // Render null when all 3 are explicitly off — prevents an empty action bar.
  if (!showGhost && !showButtonOutline && !showButtonPrimary) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "[ActionPage] All 3 buttons (showGhost / showButtonOutline / showButtonPrimary) are false. " +
        "Figma does not export this variant — at least one must be true. Returning null.",
      )
    }
    return null
  }

  // Resolve the 3 button slots (custom override or default Button)
  const ghostBtn =
    showGhost && (ghostSlot ?? (
      <Button variant="ghost" size="lg" onClick={onGhostClick}>{ghostLabel}</Button>
    ))
  const outlineBtn =
    showButtonOutline && (outlineSlot ?? (
      <Button variant="outline" size="lg" onClick={onOutlineClick}>{outlineLabel}</Button>
    ))
  const primaryBtn =
    showButtonPrimary && (primarySlot ?? (
      <Button variant="default" size="lg" onClick={onPrimaryClick}>{primaryLabel}</Button>
    ))

  if (isMobile) {
    // Mobile: VERTICAL stack — Primary top → Outline → Ghost bottom (Figma order)
    // Each button stretches full width via parent items-stretch.
    return (
      <div
        data-slot="action-page"
        data-breakpoint={bp}
        className={cn(actionPageVariants({ breakpoint: bp }), className)}
        {...props}
      >
        {primaryBtn}
        {outlineBtn}
        {ghostBtn}
      </div>
    )
  }

  // Desktop / tablet: Ghost on LEFT, [Outline + Primary] on RIGHT (ml-auto cluster)
  return (
    <div
      data-slot="action-page"
      data-breakpoint={bp}
      className={cn(actionPageVariants({ breakpoint: bp }), className)}
      {...props}
    >
      {ghostBtn}
      {(outlineBtn || primaryBtn) && (
        <div className="flex items-center gap-xs ml-auto" data-slot="action-page-right">
          {outlineBtn}
          {primaryBtn}
        </div>
      )}
    </div>
  )
}

export {
  ActionPage,
  actionPageVariants,
  type ActionPageProps,
  type ActionPageBreakpoint,
}
