import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * SprouX InputFile
 *
 * Figma: InputFile (node 66:5981) — COMPONENT_SET, 32 variants.
 *   - size:       lg (40px) | md (36px) | sm (32px) | xs (24px)
 *   - fileChosen: false | true   → driven by native file selection
 *   - state:      default | focus | error | error-focus → driven by :focus-within + aria-invalid
 *
 * Renders a styled `<label>` wrapping a visually-hidden native file input.
 * The visible "Choose File" + filename labels mirror Figma 1:1.
 *
 * Sizes follow Input conventions: matching height tokens, padding, gap, radius, typo.
 */
const inputFileVariants = cva(
  "inline-flex items-center w-full bg-input border border-border text-foreground transition-colors cursor-pointer " +
    "focus-within:outline-none focus-within:ring-[3px] focus-within:ring-ring " +
    "aria-invalid:border-destructive-border aria-invalid:focus-within:ring-ring-error " +
    "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
  {
    variants: {
      size: {
        lg: "h-size-lg rounded-lg px-md gap-sm typo-paragraph-sm",
        md: "h-size-md rounded-lg px-sm gap-xs typo-paragraph-sm",
        sm: "h-size-sm rounded-lg px-xs gap-2xs typo-paragraph-sm",
        xs: "h-size-xxs rounded-sm px-2xs gap-3xs typo-paragraph-xs",
      },
    },
    defaultVariants: { size: "md" },
  },
)

type InputFileProps = Omit<
  React.ComponentProps<"input">,
  "size" | "type" | "value" | "defaultValue"
> &
  VariantProps<typeof inputFileVariants> & {
    /** Action label shown on the left ("Choose File" by default). */
    chooseLabel?: string
    /** Text shown on the right when no file is selected. */
    placeholder?: string
    /** Controlled filename. When provided, overrides the internal filename state. Pass empty string to force the placeholder. */
    filename?: string | null
  }

function InputFile({
  className,
  size,
  chooseLabel = "Choose File",
  placeholder = "No file chosen",
  filename: filenameProp,
  onChange,
  ...inputProps
}: InputFileProps) {
  const [internalName, setInternalName] = React.useState<string | null>(null)
  const isControlled = filenameProp !== undefined
  const filename = isControlled ? filenameProp : internalName

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!isControlled) {
      const f = e.target.files?.[0]
      setInternalName(f?.name ?? null)
    }
    onChange?.(e)
  }

  return (
    <label
      data-slot="input-file"
      data-file-chosen={filename ? "true" : "false"}
      aria-invalid={inputProps["aria-invalid"]}
      className={cn(inputFileVariants({ size }), className)}
    >
      <span data-slot="input-file-action" className="shrink-0">{chooseLabel}</span>
      <span data-slot="input-file-name" className="min-w-0 truncate">
        {filename || placeholder}
      </span>
      <input
        {...inputProps}
        type="file"
        onChange={handleChange}
        className="sr-only"
      />
    </label>
  )
}

export { InputFile, inputFileVariants, type InputFileProps }
