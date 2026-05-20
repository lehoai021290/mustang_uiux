import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { CloudUpload, X, Move, FileText } from "lucide-react"

import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"

/**
 * SprouX Input Media
 *
 * Figma: Input Media family (parent `6065:16981`). Exports 2 primitives that
 * cover the 12 composite component sets in that page:
 *
 *   - `MediaUpload`  → Figma `UploadForm` (2107:2625) — dropzone, 3 states
 *                      `default | dragOver | loading`
 *   - `MediaThumb`   → Figma `Media` (3850:5691)      — 68×68 preview tile,
 *                      states `default | hover | selected | loading | error`,
 *                      variants `image | video | file`, optional clear + drag handle
 *
 * Compose them for the upper-level layouts (UploadedListFix, UploadImage*).
 */

// =====================================================================
// MediaUpload — dropzone
// =====================================================================

const mediaUploadVariants = cva(
  // Figma: dashed border (8/8 dash) with `border-strong` token across all states.
  "flex flex-col items-center justify-center gap-sm p-2xl rounded-md border border-dashed border-border-strong transition-colors w-full",
  {
    variants: {
      state: {
        // Figma default + loading: bg = white @ 10% opacity (very subtle, mostly transparent)
        default: "bg-input/10 text-foreground",
        // Figma `drag-image-in`: bg = slate-700 @ 3% opacity (almost imperceptible darken)
        "drag-image-in": "bg-foreground/5 text-foreground",
        loading: "bg-input/10 text-muted-foreground",
      },
    },
    defaultVariants: { state: "default" },
  },
)

type MediaUploadProps = Omit<React.ComponentProps<"label">, "title"> &
  VariantProps<typeof mediaUploadVariants> & {
    /** Title text shown next to the cloud icon. */
    title?: string
    /** Helper text shown below the title (e.g. "PNG, JPG up to 10MB"). */
    helper?: string
    /** Hidden native input — pass `accept`, `multiple`, `onChange`, etc. via this prop. */
    inputProps?: React.ComponentProps<"input">
    /** Override the rendered icon. Defaults to `<CloudUpload>`. */
    icon?: React.ReactNode
  }

function MediaUpload({
  state,
  className,
  title = "Click to upload or drag and drop",
  helper = "PNG, JPG up to 10MB",
  inputProps,
  icon,
  children,
  ...props
}: MediaUploadProps) {
  const s = state ?? "default"

  return (
    <label
      data-slot="media-upload"
      data-state={s}
      className={cn(mediaUploadVariants({ state: s }), className)}
      {...props}
    >
      {s === "loading" ? (
        <span className="typo-paragraph-sm text-muted-foreground">Loading...</span>
      ) : (
        <>
          {icon ?? <CloudUpload className="size-xl text-muted-foreground" aria-hidden="true" />}
          <div className="flex flex-col items-center gap-3xs text-center">
            <span className="typo-paragraph-sm text-foreground">{title}</span>
            {helper && (
              <span className="typo-paragraph-xs text-muted-foreground">{helper}</span>
            )}
          </div>
        </>
      )}
      {children}
      <input type="file" className="sr-only" {...inputProps} />
    </label>
  )
}

// =====================================================================
// MediaThumb — 68×68 preview tile
// =====================================================================

const mediaThumbVariants = cva(
  // `group` enables CSS-driven hover overlay reveal (no need to force state="hover")
  "group relative flex items-center justify-center shrink-0 overflow-hidden rounded-lg bg-input transition-colors",
  {
    variants: {
      state: {
        default: "border border-border",
        hover: "border border-border",
        selected: "border-2 border-primary",
        loading: "border border-border",
        // Figma `error` + `error-hover` — both render same red border + light bg + Error label.
        // error-hover additionally forces close × button visible (matches Figma error-hover variant).
        error: "border border-destructive",
        "error-hover": "border border-destructive",
      },
      size: {
        sm: "size-[48px]",
        md: "size-[68px]",
        lg: "size-[88px]",
      },
    },
    defaultVariants: { state: "default", size: "md" },
  },
)

type MediaThumbProps = Omit<React.ComponentProps<"div">, "children" | "draggable"> &
  VariantProps<typeof mediaThumbVariants> & {
    /** Image / video poster src. Falls back to the file icon when omitted (variant=file). */
    src?: string
    /** Visual variant — controls the placeholder icon when no `src`. Matches Figma `variant`. */
    variant?: "image" | "video" | "file"
    /** Accessible label for the image. */
    alt?: string
    /** Show the close × button on hover. Matches Figma `clearable`. Default `true` when `onRemove` is provided. */
    clearable?: boolean
    /** Click handler for the close × button (top-right). Required when `clearable=true`. */
    onRemove?: (e: React.MouseEvent<HTMLButtonElement>) => void
    /** Show the drag handle (Move icon, top-left). Matches Figma `drag&Drop`. */
    dragDrop?: boolean
    /** Error message rendered as an overlay caption. */
    errorMessage?: string
    /** Progress 0..100 for the loading state. */
    progress?: number
    /** Duration label (e.g. "1:23") shown bottom-right on video thumbs. */
    duration?: string
  }

function MediaThumb({
  className,
  state,
  size,
  src,
  variant = "image",
  alt = "",
  clearable = true,
  onRemove,
  dragDrop,
  errorMessage,
  progress = 40,
  duration,
  ...props
}: MediaThumbProps) {
  const s = state ?? "default"
  // Forced overlay when state explicitly set to hover/selected/error-hover (demo / controlled states).
  // Otherwise use CSS group-hover so overlay reveals on real mouse hover only.
  const forceOverlay = s === "hover" || s === "selected" || s === "error-hover"
  const isError = s === "error" || s === "error-hover"
  // Visibility class: when forced, always visible. Otherwise hidden by default + visible on group-hover.
  const overlayVisibility = forceOverlay
    ? "opacity-100"
    : "opacity-0 group-hover:opacity-100 transition-opacity"

  return (
    <div
      data-slot="media-thumb"
      data-state={s}
      data-variant={variant}
      className={cn(mediaThumbVariants({ state: s, size }), className)}
      {...props}
    >
      {/* ── Background slot — Figma: error overrides all variants (image hidden, bg-border) ── */}
      {isError ? (
        // Error replaces media slot for ALL variants (image / video / file)
        <div className="absolute inset-0 bg-border" />
      ) : variant === "file" ? (
        <FileText className="size-xl text-muted-foreground" aria-hidden="true" />
      ) : src ? (
        <img
          src={src}
          alt={alt}
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}

      {/* ── Loading dim overlay (Figma: image fills with slate-700/60% on top of IMAGE) ── */}
      {s === "loading" && src && variant !== "file" && (
        <div className="absolute inset-0 bg-backdrop" />
      )}

      {/* ── Loading progress bar — Figma: 60×8 centered (top:30, left:4) ── */}
      {s === "loading" && (
        <div className="absolute top-1/2 left-3xs right-3xs -translate-y-1/2">
          <Progress value={progress} className="h-2xs" />
        </div>
      )}

      {/* ── Duration badge (video) — Figma: 35×24 chip at (29,40) → 4px inset from bottom+right, rounded-lg, slate-700/60% bg ── */}
      {duration && variant === "video" && !isError && s !== "loading" && (
        <div className="absolute bottom-3xs right-3xs w-[35px] h-xl mb-0 flex items-center justify-center typo-paragraph-xs-medium text-white bg-backdrop rounded-lg">
          {duration}
        </div>
      )}

      {/* ── Drag handle (Move) — Figma: top-left corner, no inset, 24×24, bg-border, rounded-sm. Visible on real hover OR forced state. ── */}
      {dragDrop && s !== "loading" && !isError && (
        <button
          type="button"
          aria-label="Drag to reorder"
          className={cn(
            "absolute top-0 left-0 size-xl rounded-sm bg-border text-foreground flex items-center justify-center hover:bg-muted cursor-grab active:cursor-grabbing",
            overlayVisibility,
          )}
        >
          <Move className="size-md" aria-hidden="true" />
        </button>
      )}

      {/* ── Error label — Figma HelpText (showIcon=false): "Error" centered horizontally + vertically. typo-paragraph-xs-medium avoids the regular variant's margin-bottom that pushes text up. ── */}
      {isError && (
        <div className="absolute inset-0 flex items-center justify-center px-3xs">
          <span className="typo-paragraph-xs-medium text-destructive text-center leading-tight">
            {errorMessage || "Error"}
          </span>
        </div>
      )}

      {/* ── Close × — Figma: top-right with 4px inset, 24×24, bg-backdrop, rounded-full. z-10 above error overlay. Always visible in error state, hover-revealed otherwise. ── */}
      {clearable && onRemove && s !== "loading" && (
        <button
          type="button"
          aria-label="Remove"
          onClick={onRemove}
          className={cn(
            "absolute top-3xs right-3xs z-10 size-xl rounded-full bg-backdrop text-white flex items-center justify-center hover:opacity-80",
            isError ? "opacity-100" : overlayVisibility,
          )}
        >
          <X className="size-md" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

export {
  MediaUpload,
  MediaThumb,
  mediaUploadVariants,
  mediaThumbVariants,
  type MediaUploadProps,
  type MediaThumbProps,
}
