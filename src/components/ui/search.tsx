import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Search as SearchIcon, X } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * SprouX Search
 *
 * Figma: Search (4290:5029) — COMPONENT_SET 32 variants:
 *   state × value × size (md / lg)
 *
 * Two visual sizes:
 *   - md (320×36): standard input look — white bg, rounded-md, border-border
 *   - lg (320×40): pill shape — bg-muted (slate-100), rounded-full, dark search icon
 *
 * Both render an `<input type="search">` wrapped in a styled container with
 * left search icon + optional right clear (X) button when value is non-empty.
 */

const searchVariants = cva(
  "inline-flex items-center w-full bg-input text-foreground transition-colors " +
    "focus-within:outline-none focus-within:ring-[3px] focus-within:ring-ring " +
    "aria-invalid:border-destructive-border aria-invalid:focus-within:ring-ring-error " +
    "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
  {
    variants: {
      size: {
        // Figma md — 36px tall, white bg, border, rounded-md, px-12 gap-8, search icon muted
        md: "h-size-md rounded-lg border border-border px-sm gap-xs typo-paragraph-sm [&_[data-slot=search-icon]]:text-muted-foreground",
        // Figma lg — 40px tall, bg-muted (slate-100), border, rounded-full, px-16 gap-12, search icon foreground
        lg: "h-size-lg rounded-full border border-border bg-muted px-md gap-sm typo-paragraph-sm [&_[data-slot=search-icon]]:text-foreground",
      },
    },
    defaultVariants: { size: "md" },
  },
)

type SearchProps = Omit<React.ComponentProps<"input">, "size" | "type"> &
  VariantProps<typeof searchVariants> & {
    /** Show clear (×) button on the right when value is non-empty. Defaults to `true`. */
    clearable?: boolean
    /** Click handler for the clear (×) button. Required when controlled. */
    onClear?: () => void
  }

function Search({
  className,
  size,
  value,
  defaultValue,
  onChange,
  clearable = true,
  onClear,
  placeholder = "Search",
  ...props
}: SearchProps) {
  const [internal, setInternal] = React.useState(defaultValue ?? "")
  const isControlled = value !== undefined
  const currentValue = isControlled ? String(value ?? "") : String(internal)
  const inputRef = React.useRef<HTMLInputElement>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!isControlled) setInternal(e.target.value)
    onChange?.(e)
  }

  function handleClear() {
    if (!isControlled) setInternal("")
    onClear?.()
    inputRef.current?.focus()
  }

  const showClear = clearable && currentValue.length > 0 && !props.disabled

  return (
    <div
      data-slot="search"
      data-size={size ?? "md"}
      aria-invalid={props["aria-invalid"]}
      className={cn(searchVariants({ size }), className)}
    >
      <SearchIcon
        data-slot="search-icon"
        className="size-md shrink-0"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        type="search"
        value={isControlled ? currentValue : undefined}
        defaultValue={isControlled ? undefined : defaultValue}
        onChange={handleChange}
        placeholder={placeholder}
        className="flex-1 min-w-0 bg-transparent outline-none text-inherit placeholder:text-muted-foreground disabled:cursor-not-allowed [font:inherit] [letter-spacing:inherit] [line-height:inherit] [&::-webkit-search-cancel-button]:appearance-none"
        {...props}
      />
      {showClear && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={handleClear}
          tabIndex={-1}
          className="size-md shrink-0 flex items-center justify-center text-muted-foreground hover:text-foreground"
        >
          <X className="size-md" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

export { Search, searchVariants, type SearchProps }
