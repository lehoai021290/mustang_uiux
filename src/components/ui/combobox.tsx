import * as React from "react"
import { Check, ChevronsUpDown, X } from "lucide-react"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

/**
 * SprouX Combobox
 *
 * Figma: [SprouX - DS] Foundation & Component
 *   Combobox       (5748:242) — size, state, value (placeholder|typing|value), multi
 *   ComboboxTag    (5810:20)  — removable, state (default|hover)
 *   ComboboxPopover (5795:283) — spacing
 *
 * Props:
 *   size         — "lg"(40px) | "md"(36px) | "sm"(32px)
 *   state        — "default" | "error" | "error-focus" | "disabled"
 *   multi        — enable multi-select (shows ComboboxTag per selection)
 *   allowTyping  — trigger becomes an input (Figma value=typing)
 */

export type ComboboxOption = { value: string; label: string }
type ComboboxSize  = "lg" | "md" | "sm"
type ComboboxState = "default" | "error" | "error-focus" | "disabled"

// ─── ComboboxTag (Figma 5810:20) ───────────────────────────────────────────

function ComboboxTag({
  className,
  removable = true,
  onRemove,
  children,
  ...props
}: React.ComponentProps<"span"> & {
  removable?: boolean
  onRemove?: (e: React.MouseEvent) => void
}) {
  return (
    <span
      data-slot="combobox-tag"
      className={cn(
        "inline-flex items-center h-5 rounded-sm border border-border",
        "bg-secondary text-foreground typo-paragraph-xs",
        removable ? "gap-[3px] pl-[6px] pr-1" : "px-[6px]",
        className
      )}
      {...props}
    >
      <span className="whitespace-nowrap leading-none">{children}</span>
      {removable && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove"
          className="flex items-center justify-center size-3 shrink-0 text-muted-foreground hover:text-destructive transition-colors"
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  )
}

// ─── Trigger variants ───────────────────────────────────────────────────────

const triggerVariants = cva(
  [
    "flex w-full items-center gap-xs border border-border bg-input",
    "rounded-lg text-left transition-colors cursor-pointer overflow-hidden",
    "focus-visible:outline-none",
  ].join(" "),
  {
    variants: {
      size: {
        // Height + padding only — no text styles on container (avoids line-height baseline shift)
        lg: "h-size-lg pl-md pr-xs",
        md: "h-size-md pl-sm pr-xs",
        sm: "h-size-sm pl-xs pr-xs",
      },
      state: {
        default:       "focus-within:shadow-focus-ring",
        error:         "border-destructive-border focus-within:shadow-focus-ring-error",
        "error-focus": "border-destructive-border shadow-focus-ring-error",
        disabled:      "opacity-50 pointer-events-none cursor-not-allowed",
      },
    },
    defaultVariants: { size: "md", state: "default" },
  }
)

// ─── Combobox ───────────────────────────────────────────────────────────────

function Combobox({
  options,
  value,
  values,
  onValueChange,
  onValuesChange,
  placeholder     = "Select option...",
  searchPlaceholder = "Search...",
  emptyText       = "No results found.",
  size            = "md",
  state           = "default",
  multi           = false,
  allowTyping     = false,
  className,
}: {
  options:           ComboboxOption[]
  value?:            string
  values?:           string[]
  onValueChange?:    (value: string) => void
  onValuesChange?:   (values: string[]) => void
  placeholder?:      string
  searchPlaceholder?: string
  emptyText?:        string
  size?:             ComboboxSize
  state?:            ComboboxState
  multi?:            boolean
  allowTyping?:      boolean
  className?:        string
}) {
  const [open, setOpen] = React.useState(false)
  const [inputValue, setInputValue] = React.useState("")

  // Single-select state
  const [singleVal, setSingleVal] = React.useState(value ?? "")
  React.useEffect(() => { if (value !== undefined) setSingleVal(value) }, [value])

  // Multi-select state
  const [multiVals, setMultiVals] = React.useState<string[]>(values ?? [])
  React.useEffect(() => { if (values !== undefined) setMultiVals(values) }, [values])

  const isDisabled = state === "disabled"

  const handleSingleSelect = (val: string) => {
    const next = val === singleVal ? "" : val
    setSingleVal(next)
    onValueChange?.(next)
    setOpen(false)
    setInputValue("")
  }

  const handleMultiSelect = (val: string) => {
    const next = multiVals.includes(val)
      ? multiVals.filter((v) => v !== val)
      : [...multiVals, val]
    setMultiVals(next)
    onValuesChange?.(next)
  }

  const removeTag = (val: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    const next = multiVals.filter((v) => v !== val)
    setMultiVals(next)
    onValuesChange?.(next)
  }

  const selectedLabel = options.find((o) => o.value === singleVal)?.label

  const filteredOptions = allowTyping && inputValue
    ? options.filter((o) => o.label.toLowerCase().includes(inputValue.toLowerCase()))
    : options

  const hasMultiSelections = multi && multiVals.length > 0

  return (
    <Popover open={open} onOpenChange={isDisabled ? undefined : setOpen}>
      <PopoverTrigger asChild>
        <div
          role="combobox"
          tabIndex={isDisabled ? -1 : 0}
          aria-expanded={open}
          aria-disabled={isDisabled}
          onClick={() => !isDisabled && setOpen((v) => !v)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setOpen((v) => !v)
          }}
          className={cn(triggerVariants({ size, state }), className)}
        >
          {/* Unified content area: tags + input/label */}
          <div
            className="flex flex-1 items-center gap-xs overflow-hidden min-w-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Multi tags — 1 line, no wrap */}
            {multi && multiVals.map((val) => {
              const opt = options.find((o) => o.value === val)
              return opt ? (
                <ComboboxTag key={val} onRemove={(e) => removeTag(val, e)}>
                  {opt.label}
                </ComboboxTag>
              ) : null
            })}

            {/* Typing input (Figma value=typing) */}
            {allowTyping ? (
              <input
                className="flex-1 min-w-0 bg-transparent outline-none text-sm leading-none text-foreground placeholder:text-muted-foreground"
                placeholder={multiVals.length > 0 ? "" : placeholder}
                value={inputValue}
                onClick={(e) => { e.stopPropagation(); setOpen(true) }}
                onChange={(e) => { setInputValue(e.target.value); setOpen(true) }}
              />
            ) : !hasMultiSelections ? (
              /* Static label — leading-none prevents line-height baseline shift */
              <span className={cn("flex-1 truncate text-sm leading-none", !selectedLabel && "text-muted-foreground")}>
                {selectedLabel ?? placeholder}
              </span>
            ) : null}
          </div>

          <ChevronsUpDown className="size-md shrink-0 text-muted-foreground" />
        </div>
      </PopoverTrigger>

      <PopoverContent
        className="p-0"
        style={{ width: "var(--radix-popover-trigger-width)" }}
      >
        <Command>
          {!allowTyping && <CommandInput placeholder={searchPlaceholder} />}
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {filteredOptions.map((option) => {
                const isSelected = multi
                  ? multiVals.includes(option.value)
                  : singleVal === option.value
                return (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={multi ? handleMultiSelect : handleSingleSelect}
                  >
                    <Check className={cn("size-md shrink-0", isSelected ? "opacity-100" : "opacity-0")} />
                    {option.label}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export { Combobox, ComboboxTag }
