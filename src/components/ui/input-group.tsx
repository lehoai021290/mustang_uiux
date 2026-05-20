import * as React from "react"
import { Plus, ArrowUp } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * SprouX InputGroup
 *
 * Figma: InputGroup (node 2276:20539) — COMPONENT_SET, 45 variants
 *   (state × value × showAddMedia × showCountText × showCursor).
 *
 * Composite chat-style input: textarea body + toolbar with optional
 * Add-Media button (left), character counter + Send button (right).
 *
 * Layout (mirrors Figma):
 *   InputGroup root — flex flex-col, rounded-md, bg-input, border-border
 *     ├─ Textarea body — px-sm pt-sm pb-2xs, bg transparent, resize-none
 *     └─ Toolbar — flex items-center gap-xs, px-sm pb-sm pt-2xs
 *          ├─ AddMedia (24×24, rounded-full, border) — optional
 *          └─ Right cluster (flex-1, justify-end, gap-xs)
 *               ├─ Counter "{count} / {max} characters" — optional
 *               └─ Send (24×24, rounded-sm, bg-primary)
 */

type InputGroupProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  /** Controlled value. Omit for uncontrolled mode. */
  value?: string
  /** Initial value for uncontrolled mode. */
  defaultValue?: string
  /** Fires on every input change with the new string value. */
  onChange?: (value: string) => void
  /** Textarea placeholder. */
  placeholder?: string
  /** Max characters allowed. Drives the counter. */
  maxLength?: number
  /** Disable both textarea + buttons. */
  disabled?: boolean
  /** Show the Add-Media (+) button on the toolbar left. */
  showAddMedia?: boolean
  /** Show the "{count} / {max} characters" counter. */
  showCountText?: boolean
  /** Number of textarea rows shown. */
  rows?: number
  /** Click handler for Send button. Receives current value. */
  onSend?: (value: string) => void
  /** Click handler for the + Add-Media button. */
  onAddMedia?: () => void
}

function InputGroup({
  value: valueProp,
  defaultValue,
  onChange,
  placeholder = "Type your answer...",
  maxLength = 500,
  disabled,
  showAddMedia = true,
  showCountText = true,
  rows = 2,
  onSend,
  onAddMedia,
  className,
  ...props
}: InputGroupProps) {
  const [internal, setInternal] = React.useState(defaultValue ?? "")
  const isControlled = valueProp !== undefined
  const value = isControlled ? valueProp : internal

  function handleChange(v: string) {
    if (!isControlled) setInternal(v)
    onChange?.(v)
  }

  function handleSend() {
    if (!value.trim()) return
    onSend?.(value)
    if (!isControlled) setInternal("")
  }

  return (
    <div
      data-slot="input-group"
      data-disabled={disabled || undefined}
      className={cn(
        "flex flex-col rounded-md bg-input border border-border transition-colors w-full",
        "focus-within:outline-none focus-within:ring-[3px] focus-within:ring-ring",
        "aria-invalid:border-destructive-border aria-invalid:focus-within:ring-ring-error",
        "data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed",
        className,
      )}
      aria-invalid={props["aria-invalid"]}
      {...props}
    >
      {/* Top: textarea */}
      <textarea
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        rows={rows}
        className="w-full bg-transparent outline-none typo-paragraph-sm-medium resize-none placeholder:text-muted-foreground text-foreground px-sm pt-sm pb-2xs disabled:cursor-not-allowed"
      />

      {/* Bottom: toolbar */}
      <div className="flex items-center gap-xs px-sm pb-sm pt-2xs">
        {showAddMedia && (
          <button
            type="button"
            aria-label="Add media"
            onClick={onAddMedia}
            disabled={disabled}
            className="size-xl rounded-full border border-border bg-input/10 text-muted-foreground flex items-center justify-center shrink-0 hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="size-md" aria-hidden="true" />
          </button>
        )}
        <div className="flex-1 flex items-center justify-end gap-xs">
          {showCountText && (
            <span className="typo-paragraph-sm-medium text-muted-foreground tabular-nums">
              {value.length} / {maxLength} characters
            </span>
          )}
          <button
            type="button"
            aria-label="Send"
            onClick={handleSend}
            disabled={disabled || !value.trim()}
            className="size-xl rounded-sm bg-primary text-primary-foreground flex items-center justify-center shrink-0 hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowUp className="size-md" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}

export { InputGroup, type InputGroupProps }
