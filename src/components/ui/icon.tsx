import * as React from "react"

import { cn } from "@/lib/utils"

// Multi-color brand SVGs — imported as static assets, rendered via <img>.
// Brand colors are baked-in; do not tint these via `text-*`.
import iconGoogle from "@/assets/icons/google.svg"
import iconFacebook from "@/assets/icons/facebook.svg"
import iconX from "@/assets/icons/x.svg"
import iconYoutube from "@/assets/icons/youtube.svg"
import iconInstagram from "@/assets/icons/instagram.svg"
import iconTiktok from "@/assets/icons/tiktok.svg"
import iconThreads from "@/assets/icons/threads.svg"
import iconEmail from "@/assets/icons/email.svg"
import iconLandingPage from "@/assets/icons/landing-page.svg"
import iconMastercard from "@/assets/icons/mastercard.svg"
import iconVisa from "@/assets/icons/visa.svg"
import iconCardDefault from "@/assets/icons/card-default.svg"

/**
 * SprouX Icon
 *
 * Figma:
 *   - Icons - External (node 2191:3413) — 14 brand & status icons
 *
 * Type-safe wrapper rendering brand icons by `name`. For Lucide icons, import
 * directly from `lucide-react` — Lucide already provides component-per-icon
 * with `currentColor` support.
 *
 * Icon types:
 *   - Multi-color brand (12): Google, Facebook, X, YouTube, Instagram, TikTok,
 *     Threads, Email, LandingPage, Mastercard, Visa, CardDefault.
 *     Brand colors are intentional — do not tint.
 *   - Single-color status (2): Success, Verified. Use `currentColor` for the
 *     primary fill — tint with `text-*` utility (default `text-primary`).
 *
 * Sizing: control via `className` with foundation tokens (`size-md`, `size-lg`,
 * `size-xl`). Default keeps Figma native aspect ratio per category.
 */

type BrandIconMeta = {
  src: string
  /** Aspect-correct default classes (Figma native size). */
  defaultClass: string
  label: string
}

const BRAND_ICONS = {
  google: { src: iconGoogle, defaultClass: "size-xl", label: "Google" },
  facebook: { src: iconFacebook, defaultClass: "size-xl", label: "Facebook" },
  x: { src: iconX, defaultClass: "size-xl", label: "X" },
  youtube: { src: iconYoutube, defaultClass: "size-xl", label: "YouTube" },
  instagram: { src: iconInstagram, defaultClass: "size-xl", label: "Instagram" },
  tiktok: { src: iconTiktok, defaultClass: "size-xl", label: "TikTok" },
  threads: { src: iconThreads, defaultClass: "size-xl", label: "Threads" },
  email: { src: iconEmail, defaultClass: "size-xl", label: "Email" },
  "landing-page": { src: iconLandingPage, defaultClass: "size-xl", label: "Landing Page" },
  mastercard: { src: iconMastercard, defaultClass: "h-[14px] w-[20px]", label: "Mastercard" },
  visa: { src: iconVisa, defaultClass: "h-[14px] w-[20px]", label: "Visa" },
  "card-default": { src: iconCardDefault, defaultClass: "h-[14px] w-[20px]", label: "Card" },
} as const satisfies Record<string, BrandIconMeta>

type BrandIconName = keyof typeof BRAND_ICONS
type StatusIconName = "success" | "verified"
type IconName = BrandIconName | StatusIconName

const STATUS_ICON_NAMES = new Set<string>(["success", "verified"])

type IconProps = {
  name: IconName
  className?: string
  /** Override accessibility label. Defaults to the icon's brand name. Pass empty string for decorative-only icons. */
  alt?: string
}

function Icon({ name, className, alt }: IconProps) {
  if (STATUS_ICON_NAMES.has(name)) {
    const StatusComp = name === "success" ? IconSuccess : IconVerified
    return <StatusComp className={className} aria-label={alt || undefined} />
  }
  const meta = BRAND_ICONS[name as BrandIconName]
  return (
    <img
      src={meta.src}
      alt={alt ?? meta.label}
      data-slot="icon"
      data-name={name}
      className={cn("inline-block shrink-0", meta.defaultClass, className)}
    />
  )
}

/* ----------------------------------------------------------------
   Single-color status icons (inline SVG with currentColor)
   ---------------------------------------------------------------- */

type StatusSvgProps = Omit<React.SVGProps<SVGSVGElement>, "viewBox" | "fill" | "xmlns">

/**
 * Filled circle with white checkmark. Color tintable via `text-*`.
 * Figma: SuccessIcon (4428:3899, 16×16). Default color = brand primary (teal).
 */
function IconSuccess({ className, ...props }: StatusSvgProps) {
  return (
    <svg
      data-slot="icon"
      data-name="success"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("inline-block shrink-0 size-md text-primary", className)}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
    >
      <path
        d="M0 8C0 3.58172 3.58172 0 8 0C12.4183 0 16 3.58172 16 8C16 12.4183 12.4183 16 8 16C3.58172 16 0 12.4183 0 8Z"
        fill="currentColor"
      />
      <path
        d="M12.3572 4.1907C12.5281 4.01985 12.805 4.01985 12.9759 4.1907C13.1467 4.36156 13.1467 4.63851 12.9759 4.80936L6.55922 11.226C6.38837 11.3969 6.11142 11.3969 5.94056 11.226L3.02389 8.30936C2.85304 8.13851 2.85304 7.86157 3.02389 7.69071C3.18408 7.53052 3.43767 7.52034 3.60951 7.66052L3.64255 7.69071L6.24989 10.2981L12.3572 4.1907Z"
        fill="white"
      />
    </svg>
  )
}

/**
 * Filled scalloped badge with white checkmark. Color tintable via `text-*`.
 * Figma: VerifiedIcon (6587:33986, 16×16). Default color = brand primary (teal).
 */
function IconVerified({ className, ...props }: StatusSvgProps) {
  return (
    <svg
      data-slot="icon"
      data-name="verified"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("inline-block shrink-0 size-md text-primary", className)}
      aria-hidden={props["aria-label"] ? undefined : true}
      {...props}
    >
      <path
        d="M7.97388 0.733582C8.5054 0.733602 9.0285 0.867634 9.49471 1.1229C9.86173 1.32389 10.1836 1.59565 10.4439 1.92043C10.8601 1.87259 11.283 1.90671 11.6874 2.02395C12.2002 2.17263 12.6673 2.44852 13.0448 2.82603C13.4224 3.20365 13.6983 3.6712 13.8469 4.1841C13.964 4.58826 13.9982 5.01047 13.9504 5.42629C14.2754 5.68671 14.5475 6.00893 14.7486 6.37616C15.0038 6.84235 15.1373 7.3655 15.1373 7.89699C15.1373 8.42848 15.0038 8.95163 14.7486 9.41783C14.5475 9.78509 14.2748 10.1066 13.9498 10.367C13.9973 10.7824 13.9638 11.2042 13.8469 11.6079C13.6986 12.12 13.4234 12.5867 13.0468 12.9641C12.6702 13.3414 12.2043 13.6174 11.6926 13.7668C11.2891 13.8846 10.8673 13.9189 10.4517 13.8723C10.1913 14.1988 9.86931 14.4729 9.50122 14.675C9.03425 14.9313 8.50983 15.0656 7.97713 15.0656C7.44444 15.0656 6.92 14.9313 6.45304 14.675C6.08509 14.4729 5.76289 14.1993 5.50252 13.8729C5.0876 13.9202 4.66621 13.8868 4.26294 13.77C3.75089 13.6217 3.28418 13.3465 2.90682 12.9699C2.52953 12.5934 2.25347 12.1274 2.10409 11.6157C1.98637 11.2125 1.9514 10.7908 1.99797 10.3755C1.6703 10.1152 1.39554 9.79286 1.19263 9.42434C0.935072 8.95652 0.800059 8.43102 0.800049 7.89699C0.80006 7.36295 0.935056 6.83747 1.19263 6.36965C1.39562 6.00097 1.67012 5.67816 1.99797 5.41783C1.95152 5.00278 1.98645 4.58129 2.10409 4.17824C2.25349 3.66655 2.5295 3.20062 2.90682 2.82408C3.2842 2.44749 3.75085 2.17226 4.26294 2.02395C4.6664 1.90711 5.08806 1.87302 5.50317 1.92043C5.76355 1.59548 6.08589 1.32397 6.45304 1.1229C6.91924 0.867658 7.44238 0.733603 7.97388 0.733582Z"
        fill="currentColor"
      />
      <path
        d="M11.2715 5.61322C11.0111 5.3292 10.5891 5.3292 10.3287 5.61322L7.24448 8.97788L5.93804 7.55266L5.88769 7.50247C5.62583 7.26944 5.23941 7.28637 4.99531 7.55266C4.73496 7.83668 4.73496 8.29707 4.99531 8.58109L6.77312 10.5205C7.03347 10.8045 7.45549 10.8045 7.71584 10.5205L11.2715 6.64166C11.5318 6.35763 11.5318 5.89725 11.2715 5.61322Z"
        fill="white"
      />
    </svg>
  )
}

export {
  Icon,
  IconSuccess,
  IconVerified,
  BRAND_ICONS,
  type IconName,
  type BrandIconName,
  type StatusIconName,
  type IconProps,
}
