import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { ArrowUpDown, ChevronUp, ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

/**
 * SprouX Data Table
 *
 * Figma:
 *   - TableHeader (node 19:6472)
 *   - TableCell   (node 19:6314)
 *
 * Wrapper around base Table primitives that exposes Figma's content-variant API
 * for header cells (4 content types) and body cells (12 content types) plus
 * sortable + tooltip behavior.
 *
 * Use the base `<Table>`, `<TableHeader>`, `<TableBody>`, `<TableRow>` primitives
 * for the structure, and `<DataTableHead>` / `<DataTableCell>` here for cells.
 */

/* ================================================================
   DataTableHead — Figma TableHeader (19:6472)
   ================================================================ */

const dataTableHeadVariants = cva(
  "h-size-xl p-xs align-middle typo-paragraph-sm-semibold text-foreground",
  {
    variants: {
      showBorder: {
        true: "border-b border-border",
        false: "",
      },
    },
    defaultVariants: { showBorder: true },
  }
)

type DataTableHeadContent = "text" | "sortable" | "checkbox" | "empty"

type DataTableHeadProps = Omit<React.ComponentProps<"th">, "content"> &
  VariantProps<typeof dataTableHeadVariants> & {
    /** Cell content type — matches Figma `content` variant 1:1. */
    content?: DataTableHeadContent
    /** Horizontal alignment. Maps to Figma `align`. */
    align?: "left" | "right"
    /** When true, wraps label in a tooltip trigger with dashed underline. */
    showTooltip?: boolean
    /** Tooltip body shown on hover/focus when `showTooltip` is true. */
    tooltipContent?: React.ReactNode
    /** Current sort direction (for `content="sortable"`). */
    sortDir?: "asc" | "desc" | null
    /** Click handler for sortable header. */
    onSort?: () => void
    /** Checked state for `content="checkbox"`. */
    checked?: boolean | "indeterminate"
    /** Change handler for `content="checkbox"`. */
    onCheckedChange?: (checked: boolean) => void
  }

function DataTableHead({
  content = "text",
  align = "left",
  showBorder,
  showTooltip,
  tooltipContent,
  sortDir = null,
  onSort,
  checked,
  onCheckedChange,
  children,
  className,
  ...props
}: DataTableHeadProps) {
  const labelNode =
    showTooltip && tooltipContent ? (
      <TooltipProvider delayDuration={150}>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="underline decoration-dashed decoration-1 underline-offset-4 decoration-border-strong cursor-help">
              {children}
            </span>
          </TooltipTrigger>
          <TooltipContent>{tooltipContent}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    ) : (
      <span>{children}</span>
    )

  let body: React.ReactNode = null
  if (content === "text") {
    body = labelNode
  } else if (content === "sortable") {
    const SortIcon =
      sortDir === "asc" ? ChevronUp : sortDir === "desc" ? ChevronDown : ArrowUpDown
    body = (
      <button
        type="button"
        onClick={onSort}
        className="inline-flex items-center gap-xs typo-paragraph-sm-semibold cursor-pointer hover:text-foreground focus-visible:outline-none focus-visible:shadow-focus-ring rounded-sm"
        aria-sort={
          sortDir === "asc"
            ? "ascending"
            : sortDir === "desc"
            ? "descending"
            : "none"
        }
      >
        {labelNode}
        <SortIcon className="size-md text-foreground-subtle opacity-50 shrink-0" aria-hidden="true" />
      </button>
    )
  } else if (content === "checkbox") {
    body = (
      <Checkbox
        checked={checked}
        onCheckedChange={(c) => onCheckedChange?.(Boolean(c))}
        aria-label="Select all rows"
      />
    )
  }
  // content === "empty" → body stays null

  return (
    <th
      data-slot="data-table-head"
      data-content={content}
      data-align={align}
      scope="col"
      className={cn(dataTableHeadVariants({ showBorder }), className)}
      {...props}
    >
      <div
        className={cn(
          "flex items-center gap-xs",
          align === "right" ? "justify-end" : "justify-start"
        )}
      >
        {body}
      </div>
    </th>
  )
}

/* ================================================================
   DataTableCell — Figma TableCell (19:6314)
   ================================================================ */

const dataTableCellVariants = cva(
  "p-xs align-middle typo-paragraph-sm text-foreground",
  {
    variants: {
      showBorder: {
        true: "border-b border-border",
        false: "",
      },
    },
    defaultVariants: { showBorder: true },
  }
)

type DataTableCellContent =
  | "text-1-line"
  | "text-2-lines"
  | "text-with-label"
  | "text-with-thumbnail"
  | "checkbox"
  | "badge"
  | "avatar"
  | "avatar-name"
  | "buttons"
  | "actions"
  | "input"
  | "blank"

type DataTableCellProps = Omit<React.ComponentProps<"td">, "content"> &
  VariantProps<typeof dataTableCellVariants> & {
    /** Cell content type — matches Figma `content` variant 1:1 (12 patterns). */
    content?: DataTableCellContent
    /** Horizontal alignment. Maps to Figma `align`. */
    align?: "left" | "right"
    /** Secondary line (for `content="text-2-lines"` and `"text-with-thumbnail"`). Can include inline icon. */
    secondary?: React.ReactNode
    /** Label above value (for `content="text-with-label"`). */
    label?: React.ReactNode
    /** Thumbnail node before text (for `content="text-with-thumbnail"`). */
    thumbnail?: React.ReactNode
    /** Avatar instance (for `content="avatar"` and `"avatar-name"`). */
    avatar?: React.ReactNode
    /** Checked state for `content="checkbox"`. */
    checked?: boolean | "indeterminate"
    /** Change handler for `content="checkbox"`. */
    onCheckedChange?: (checked: boolean) => void
  }

function DataTableCell({
  content = "text-1-line",
  align = "left",
  showBorder,
  secondary,
  label,
  thumbnail,
  avatar,
  checked,
  onCheckedChange,
  children,
  className,
  ...props
}: DataTableCellProps) {
  let body: React.ReactNode = null

  switch (content) {
    case "text-1-line":
      body = <span>{children}</span>
      break
    case "text-2-lines":
      body = (
        <div className={cn("flex flex-col w-full", align === "right" && "items-end text-right")}>
          <span className="typo-paragraph-sm text-foreground mb-0 w-full">{children}</span>
          <span className="typo-paragraph-xs text-foreground-subtle mb-0 w-full">{secondary}</span>
        </div>
      )
      break
    case "text-with-label":
      body = (
        <div className={cn("flex flex-col w-full", align === "right" && "items-end text-right")}>
          <span className="typo-paragraph-xs text-foreground-subtle mb-0 w-full">{label}</span>
          <span className="typo-paragraph-sm text-foreground mb-0 w-full">{children}</span>
        </div>
      )
      break
    case "text-with-thumbnail":
      body = (
        <div className={cn("flex items-center gap-xs w-full", align === "right" && "flex-row-reverse")}>
          {thumbnail}
          {secondary !== undefined ? (
            <div className={cn("flex flex-col gap-3xs flex-1 min-w-0", align === "right" && "items-end text-right")}>
              <span className="typo-paragraph-sm text-foreground mb-0 w-full">{children}</span>
              <span className={cn("typo-paragraph-xs text-foreground-subtle mb-0 inline-flex items-center gap-3xs [&_svg]:size-3 [&_svg]:text-primary w-full", align === "right" && "justify-end")}>{secondary}</span>
            </div>
          ) : (
            <span className={cn("flex-1", align === "right" && "text-right")}>{children}</span>
          )}
        </div>
      )
      break
    case "checkbox":
      body = (
        <Checkbox
          checked={checked}
          onCheckedChange={(c) => onCheckedChange?.(Boolean(c))}
          aria-label="Select row"
        />
      )
      break
    case "badge":
      body = children
      break
    case "avatar":
      body = avatar
      break
    case "avatar-name":
      body = (
        <div className="flex items-center gap-xs">
          {avatar}
          <span className="typo-paragraph-sm text-foreground mb-0 whitespace-nowrap">{children}</span>
        </div>
      )
      break
    case "buttons":
      // Figma: outer COMPONENT gap=8 (xs) between Button instances
      body = <div className="flex items-center gap-xs">{children}</div>
      break
    case "actions":
      // Figma: AL inner FRAME gap=0 — icon buttons sit tight (each icon has its own 32×32 ghost padding)
      body = <div className="flex items-center gap-0">{children}</div>
      break
    case "input":
      body = children
      break
    case "blank":
      body = null
      break
  }

  const effectiveAlign =
    content === "buttons" || content === "actions" ? "right" : align

  return (
    <td
      data-slot="data-table-cell"
      data-content={content}
      data-align={effectiveAlign}
      className={cn(dataTableCellVariants({ showBorder }), className)}
      {...props}
    >
      <div
        className={cn(
          "flex items-center gap-xs w-full",
          effectiveAlign === "right" ? "justify-end" : "justify-start"
        )}
      >
        {body}
      </div>
    </td>
  )
}

export {
  DataTableHead,
  DataTableCell,
  dataTableHeadVariants,
  dataTableCellVariants,
  type DataTableHeadProps,
  type DataTableCellProps,
  type DataTableHeadContent,
  type DataTableCellContent,
}
