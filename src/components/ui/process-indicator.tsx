import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * SprouX Process Indicator
 *
 * Figma:
 *   - ProcessIndicator       (2909:9157) — base, 9 variants × breakpoint × stepInprogress
 *     componentPropertyDefinitions: { breakpoint, stepInprogress: "1"|"2"|"3" }
 *   - ProcessIndicatorSetUp  (3389:9403) — 9 variants × inprogress × breakpoint
 *     componentPropertyDefinitions: { breakpoint, inprogress: "idea-refinement"|"convept-validation"|"inprogress3" }
 *
 * Two exports — prop names + value enums match Figma componentPropertyDefinitions exactly:
 *   - `ProcessIndicator`     — generic 3-step indicator, prop `stepInprogress: "1"|"2"|"3"`
 *                              Step labels default to "Step 1"/"Step 2"/"Step 3" (Figma) — override via `steps`.
 *   - `ProcessIndicatorSetUp` — preset for the 3-stage setup wizard, prop `inprogress`
 *                              (maps to display labels Idea Refinement / Concept Validation / Campaign Creation)
 *
 * Layout (Figma 1:1):
 *   - Container: h-size-md (36px), px-sm (12px), bg-card
 *   - desktop: row of all step labels separated by ChevronRight icon
 *              active = text-foreground, inactive = text-muted-foreground
 *   - tablet:  HORIZONTAL — current label LEFT + 3-segment progress bar RIGHT
 *   - mobile:  VERTICAL   — current label TOP + 3-segment progress bar BOTTOM (right-aligned)
 *              segments: inactive 8×8 (w-xs/h-xs), active 20×8 (w-lg/h-xs), gap-2xs (6px)
 */

// ─── ProcessIndicator (generic) ─────────────────────────────────────────────

// All dims bound to Foundation tokens (Figma 2909:9157):
//   Height  = --spacing-size-md (36px)
//   Padding = px-sm (12px L/R)
//   Desktop = HORIZONTAL gap-xs (8px)
//   Tablet  = HORIZONTAL gap-xs (8px), items center  ← label LEFT of progress bar
//   Mobile  = VERTICAL   gap-3xs (4px), items end   ← label STACKED above progress bar (right-aligned)
const piVariants = cva("flex bg-card h-size-md px-sm", {
  variants: {
    breakpoint: {
      desktop: "flex-row items-center gap-xs",
      tablet: "flex-row items-center gap-xs",
      mobile: "flex-col items-end justify-center gap-3xs",
    },
  },
  defaultVariants: { breakpoint: "desktop" },
})

// Match Figma componentPropertyDefinitions:
//   stepInprogress: "1" | "2" | "3"   (string enum, NOT 0-based index)
type StepInprogress = "1" | "2" | "3"

// Default step labels — match Figma master "Step 1"/"Step 2"/"Step 3"
const DEFAULT_STEPS: [string, string, string] = ["Step 1", "Step 2", "Step 3"]

type ProcessIndicatorProps = Omit<React.ComponentProps<"div">, "children"> &
  VariantProps<typeof piVariants> & {
    /** Figma `stepInprogress` axis — exact enum match ("1" | "2" | "3"). */
    stepInprogress: StepInprogress
    /** Optional 3-step label override. Defaults to ["Step 1","Step 2","Step 3"] per Figma master. */
    steps?: [string, string, string]
  }

function ProcessIndicator({
  stepInprogress,
  steps = DEFAULT_STEPS,
  breakpoint,
  className,
  ...props
}: ProcessIndicatorProps) {
  const bp = breakpoint ?? "desktop"
  // Figma stepInprogress is 1-indexed string; convert to 0-indexed for array access
  const safeCurrent = Math.min(Math.max(Number(stepInprogress) - 1, 0), 2)
  const currentLabel = steps[safeCurrent] ?? ""

  return (
    <div
      data-slot="process-indicator"
      data-breakpoint={bp}
      className={cn(piVariants({ breakpoint: bp }), className)}
      {...props}
    >
      {bp === "desktop" ? (
        <div className="flex items-center gap-xs">
          {steps.map((label, i) => (
            <React.Fragment key={i}>
              <span
                className={cn(
                  "typo-paragraph-sm-medium",
                  i === safeCurrent ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {label}
              </span>
              {i < steps.length - 1 && (
                <ChevronRight className="size-md text-muted-foreground" aria-hidden="true" />
              )}
            </React.Fragment>
          ))}
        </div>
      ) : (
        <>
          <span className="typo-paragraph-sm-medium text-foreground">{currentLabel}</span>
          {/* Figma Process bar: 48×8 frame, 3 segments — inactive 8×8 (xs/xs) bg-muted-foreground, active 20×8 (lg/xs) bg-foreground, gap=6 (2xs) */}
          <div className="flex items-center gap-2xs" role="progressbar" aria-valuenow={safeCurrent + 1} aria-valuemin={1} aria-valuemax={steps.length}>
            {steps.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-xs rounded-full transition-colors",
                  i === safeCurrent ? "w-lg bg-foreground" : "w-xs bg-muted-foreground",
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ─── ProcessIndicatorSetup (preset) ─────────────────────────────────────────
// Figma 3389:9403 — 3-stage campaign setup wizard.
// Property name + value names match Figma componentPropertyDefinitions exactly:
//   inprogress: "idea-refinement" | "convept-validation" | "inprogress3"
// (Note: "convept-validation" + "inprogress3" preserve Figma's raw names verbatim
//  for 1:1 sync. Display labels are mapped internally below.)

type InprogressStage = "idea-refinement" | "convept-validation" | "inprogress3"

const SETUP_STAGE_LABELS: Record<InprogressStage, string> = {
  "idea-refinement": "Idea Refinement",
  "convept-validation": "Concept Validation",
  "inprogress3": "Campaign Creation",
}
const SETUP_STAGE_ORDER: InprogressStage[] = [
  "idea-refinement",
  "convept-validation",
  "inprogress3",
]

type ProcessIndicatorSetUpProps = Omit<React.ComponentProps<"div">, "children"> &
  VariantProps<typeof piVariants> & {
    /** Current stage. Match Figma `inprogress` variant axis exactly. */
    inprogress: InprogressStage
  }

// Component name preserves Figma capitalization `SetUp` (NOT `Setup`) per 100% sync rule.
function ProcessIndicatorSetUp({
  inprogress,
  breakpoint,
  ...props
}: ProcessIndicatorSetUpProps) {
  const labels = SETUP_STAGE_ORDER.map((s) => SETUP_STAGE_LABELS[s]) as [string, string, string]
  // 1-indexed stepInprogress: idea-refinement→"1", convept-validation→"2", inprogress3→"3"
  const stepInprogress = String(SETUP_STAGE_ORDER.indexOf(inprogress) + 1) as StepInprogress
  return (
    <ProcessIndicator
      steps={labels}
      stepInprogress={stepInprogress}
      breakpoint={breakpoint}
      data-inprogress={inprogress}
      {...props}
    />
  )
}

export {
  ProcessIndicator,
  ProcessIndicatorSetUp,
  piVariants,
  SETUP_STAGE_LABELS,
  SETUP_STAGE_ORDER,
  type ProcessIndicatorProps,
  type ProcessIndicatorSetUpProps,
  type InprogressStage,
  type StepInprogress,
}
