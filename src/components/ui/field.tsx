import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import {
  TitleInput,
  TitleInformation,
  InformationText,
  type TitleInputProps,
  type TitleInformationProps,
  type InformationTextProps,
} from "@/components/ui/title"
import { HelpText, type HelpTextProps } from "@/components/ui/help-text"

/**
 * SprouX Field
 *
 * Figma:
 *   - VerticalField   (120:13754) — 12 variants × hasLabel × hasHelpText
 *   - HorizontalField (120:13775) — 12 variants × layout=block/inline
 *
 * Composable form-field wrapper covering all 24 Figma composites via 6 primitives:
 *
 *   Field          — root container (layout, inline, gap)
 *   FieldLabel     — wraps <TitleInput>          (form input variants)
 *   FieldInfoLabel — wraps <TitleInformation>    (information-* variants)
 *   FieldInfoValue — wraps <InformationText>     (information-* variants)
 *   FieldControl   — explicit wrapper for grouped controls (radio/checkbox)
 *   FieldHelp      — wraps <HelpText>            (variant + showIcon + icon)
 *
 * Layout modes (Figma):
 *   layout="vertical"            → VerticalField  (label on top, gap-3xs)
 *   layout="horizontal"          → HorizontalField layout=block  (label fixed 120px on left)
 *   layout="horizontal" inline   → HorizontalField layout=inline (label inline + ":" suffix)
 *
 * Gap (Figma itemSpacing — varies by variant):
 *   gap="3xs" (4px)  → default — form fields, info-value
 *   gap="xs"  (8px)  → information-metrics
 *   gap="sm"  (12px) → information-highlight-metrics
 *
 * Composition examples:
 *
 *   // Form input (variant=text-value default)
 *   <Field>
 *     <FieldLabel htmlFor="email">Email</FieldLabel>
 *     <Input id="email" type="email" />
 *     <FieldHelp>We'll never share your email.</FieldHelp>
 *   </Field>
 *
 *   // Form input + error help
 *   <Field>
 *     <FieldLabel htmlFor="bad">Email</FieldLabel>
 *     <Input id="bad" aria-invalid />
 *     <FieldHelp variant="error">Invalid email format.</FieldHelp>
 *   </Field>
 *
 *   // Horizontal inline (label has ":" suffix per Figma layout=inline)
 *   <Field layout="horizontal" inline>
 *     <FieldLabel>Name</FieldLabel>
 *     <Input />
 *   </Field>
 *
 *   // Information display — value (TitleInformation level=large + InformationText highlight=default)
 *   <Field>
 *     <FieldInfoLabel level="large">Status</FieldInfoLabel>
 *     <FieldInfoValue>Active</FieldInfoValue>
 *   </Field>
 *
 *   // Information display — highlight metrics (gap=12px, InformationText highlight=high)
 *   <Field gap="sm">
 *     <FieldInfoLabel>Total Revenue</FieldInfoLabel>
 *     <FieldInfoValue highlight="high">$1,234</FieldInfoValue>
 *   </Field>
 */

// ─── Context ────────────────────────────────────────────────────────────────
// Children read layout + inline so FieldLabel/FieldInfoLabel can append ":" suffix
// per Figma HorizontalField layout=inline spec.
type FieldContextValue = {
  layout: "vertical" | "horizontal"
  inline: boolean
}

const FieldContext = React.createContext<FieldContextValue>({
  layout: "vertical",
  inline: false,
})

// ─── Field root ─────────────────────────────────────────────────────────────
const fieldVariants = cva("group/field flex w-full", {
  variants: {
    layout: {
      vertical: "flex-col",
      horizontal: "flex-row items-start",
    },
    gap: {
      "3xs": "gap-3xs",
      xs: "gap-xs",
      sm: "gap-sm",
    },
  },
  defaultVariants: { layout: "vertical", gap: "3xs" },
})

type FieldProps = React.ComponentProps<"div"> &
  VariantProps<typeof fieldVariants> & {
    /** Horizontal layout only: label sits inline with `":"` suffix instead of fixed-width block. Maps to Figma HorizontalField `layout=inline`. */
    inline?: boolean
  }

function Field({ className, layout, gap, inline, ...props }: FieldProps) {
  const ctx = React.useMemo<FieldContextValue>(
    () => ({ layout: layout ?? "vertical", inline: !!inline }),
    [layout, inline],
  )
  return (
    <FieldContext.Provider value={ctx}>
      <div
        data-slot="field"
        data-layout={layout ?? "vertical"}
        data-inline={inline ? "true" : undefined}
        className={cn(fieldVariants({ layout, gap }), className)}
        {...props}
      />
    </FieldContext.Provider>
  )
}

// ─── FieldLabel — wraps <TitleInput> ────────────────────────────────────────
type FieldLabelProps = Omit<TitleInputProps, "label" | "className"> & {
  children: React.ReactNode
  htmlFor?: string
  className?: string
}

function FieldLabel({
  children,
  variant = "required",
  size = "md",
  decoration,
  htmlFor,
  className,
}: FieldLabelProps) {
  const { layout, inline } = React.useContext(FieldContext)
  const isHorizontal = layout === "horizontal"
  // Block layout: label = 120px fixed column, vertically padded to align baseline with control.
  // Inline layout: label hugs content (no fixed width).
  const horizontalClass = isHorizontal && !inline
    ? "w-[120px] shrink-0 py-2xs"
    : ""
  const Wrapper: React.ElementType = htmlFor ? "label" : "div"
  const labelText =
    typeof children === "string"
      ? children + (isHorizontal && inline ? ":" : "")
      : (children as string)
  return (
    <Wrapper
      data-slot="field-label"
      htmlFor={htmlFor}
      className={cn(horizontalClass, className)}
    >
      <TitleInput
        label={labelText}
        variant={variant}
        size={size}
        decoration={decoration}
      />
    </Wrapper>
  )
}

// ─── FieldInfoLabel — wraps <TitleInformation> ──────────────────────────────
type FieldInfoLabelProps = Omit<TitleInformationProps, "label" | "className"> & {
  children: React.ReactNode
  className?: string
}

function FieldInfoLabel({
  children,
  level = "default",
  icon,
  showTooltip,
  decoration,
  className,
}: FieldInfoLabelProps) {
  const { layout, inline } = React.useContext(FieldContext)
  const isHorizontal = layout === "horizontal"
  const horizontalClass = isHorizontal && !inline
    ? "w-[120px] shrink-0"
    : ""
  const labelText =
    typeof children === "string"
      ? children + (isHorizontal && inline ? ":" : "")
      : (children as string)
  return (
    <div data-slot="field-info-label" className={cn(horizontalClass, className)}>
      <TitleInformation
        label={labelText}
        level={level}
        icon={icon}
        showTooltip={showTooltip}
        decoration={decoration}
      />
    </div>
  )
}

// ─── FieldInfoValue — wraps <InformationText> ───────────────────────────────
type FieldInfoValueProps = Omit<InformationTextProps, "className"> & {
  className?: string
}

function FieldInfoValue({
  children,
  highlight = "default",
  align,
  moreInfo,
  className,
}: FieldInfoValueProps) {
  const { layout } = React.useContext(FieldContext)
  // Horizontal layout — Figma defaults align=right (block) / align=left (inline).
  // Honor explicit prop; otherwise fall back to right for horizontal.
  const resolvedAlign = align ?? (layout === "horizontal" ? "right" : "left")
  return (
    <InformationText
      highlight={highlight}
      align={resolvedAlign}
      moreInfo={moreInfo}
      className={cn("flex-1 min-w-0", className)}
    >
      {children}
    </InformationText>
  )
}

// ─── FieldControl ───────────────────────────────────────────────────────────
/**
 * Optional explicit wrapper for the input control. Use when:
 *   - Multiple inputs/controls need to be grouped (RadioGroup, CheckboxGroup)
 *   - Horizontal layout needs the control to fill remaining space + bundle help-text below
 */
function FieldControl({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-control"
      className={cn("flex-1 min-w-0 flex flex-col gap-3xs", className)}
      {...props}
    />
  )
}

// ─── FieldHelp — wraps <HelpText> ───────────────────────────────────────────
type FieldHelpProps = Omit<HelpTextProps, "className"> & {
  className?: string
}

function FieldHelp({
  variant = "default",
  showIcon = false,
  icon,
  children,
  className,
  ...props
}: FieldHelpProps) {
  return (
    <HelpText
      data-slot="field-help"
      variant={variant}
      showIcon={showIcon}
      icon={icon}
      className={cn(className)}
      {...props}
    >
      {children}
    </HelpText>
  )
}

export {
  Field,
  FieldLabel,
  FieldInfoLabel,
  FieldInfoValue,
  FieldControl,
  FieldHelp,
  fieldVariants,
  type FieldProps,
  type FieldLabelProps,
  type FieldInfoLabelProps,
  type FieldInfoValueProps,
  type FieldHelpProps,
}
