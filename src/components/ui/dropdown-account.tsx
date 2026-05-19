import * as React from "react"
import {
  ShoppingBag,
  User,
  Settings,
  CircleHelp,
  ExternalLink,
  MessageSquarePlus,
  LogOut,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

/**
 * SprouX Dropdown Account
 *
 * Figma:
 *   - DropdownAccount           (3768:4551) — 1 variant: logIn=true
 *     componentPropertyDefinitions: { logIn: "true" }
 *   - DropdownAccountManagement (2864:7264) — single component, 236×280
 *
 * Two layers:
 *   1. `DropdownAccountContent` — the menu content (header + 4 sections, drop into any DropdownMenu).
 *   2. `DropdownAccount` — full self-contained dropdown with Avatar trigger + popover + content.
 *
 * The default item list mirrors Figma 1:1 — 5 sections / 7 items + role-aware header:
 *   1. Header        — Avatar + name + role line ("Creator" by default)
 *   2. My orders     [ShoppingBag]
 *   3. Profile       [User]
 *      Settings      [Settings]
 *   4. Help Center   [CircleHelp + ExternalLink right]
 *      Support       [MessageSquarePlus]
 *   5. Log Out       [LogOut]   (Figma uses foreground color, NOT destructive)
 *
 * Override via `items` prop to customize.
 */

// ─── Type definitions ──────────────────────────────────────────────────────

export type DropdownAccountItem = {
  /** Unique key for React. */
  key: string
  /** Item label. */
  label: string
  /** Optional left icon (Lucide icon component instance). */
  icon?: React.ReactNode
  /** Right-side decoration (e.g. ExternalLink icon). */
  decoration?: React.ReactNode
  /** Mark as destructive (e.g. logout). */
  destructive?: boolean
  /** Click handler. */
  onSelect?: () => void
}

export type DropdownAccountSection = {
  key: string
  items: DropdownAccountItem[]
}

// Figma 1:1 — DropdownAccountManagement 236×280, sections separated by Separator (regular).
const DEFAULT_SECTIONS: DropdownAccountSection[] = [
  {
    key: "orders",
    items: [
      { key: "orders", label: "My orders", icon: <ShoppingBag /> },
    ],
  },
  {
    key: "account",
    items: [
      { key: "profile", label: "Profile", icon: <User /> },
      { key: "settings", label: "Settings", icon: <Settings /> },
    ],
  },
  {
    key: "help",
    items: [
      { key: "help-center", label: "Help Center", icon: <CircleHelp />, decoration: <ExternalLink /> },
      { key: "support", label: "Support", icon: <MessageSquarePlus /> },
    ],
  },
  {
    key: "auth",
    items: [
      // Figma Log Out text color = foreground (NOT destructive red) — no `destructive` flag
      { key: "logout", label: "Log Out", icon: <LogOut /> },
    ],
  },
]

// ─── DropdownAccountContent ─────────────────────────────────────────────────

type DropdownAccountContentProps = {
  /** User display name. */
  name?: string
  /** Role label shown under the name (Figma default: "Creator"). */
  role?: string
  /** Initials shown in the header avatar (fallback when no avatarSrc). */
  initials?: string
  /** Optional avatar image url. */
  avatarSrc?: string
  /** Override the default sections. */
  items?: DropdownAccountSection[]
  /** Click on the header (typically navigates to profile). */
  onProfileClick?: () => void
  className?: string
}

function DropdownAccountContent({
  name = "Full Name",
  role = "Creator",
  initials = "CN",
  avatarSrc,
  items = DEFAULT_SECTIONS,
  onProfileClick,
  className,
}: DropdownAccountContentProps) {
  return (
    <div data-slot="dropdown-account-content" className={cn("flex flex-col", className)}>
      {/* Section 1 (52h) — Header SelectItem with showLine2=true: Avatar + Name + Role */}
      <button
        type="button"
        onClick={onProfileClick}
        className="flex items-center gap-xs px-xs py-2xs rounded-md text-left hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
      >
        <Avatar className="size-2xl shrink-0">
          {avatarSrc && <AvatarImage src={avatarSrc} alt={name} />}
          <AvatarFallback className="typo-paragraph-sm-medium">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col min-w-0">
          <span className="typo-paragraph-sm-semibold text-foreground truncate">{name}</span>
          <span className="typo-paragraph-xs text-muted-foreground truncate mb-0">{role}</span>
        </div>
      </button>

      {/* Sections 2-5 — separated by Separator (regular = 4px top/bottom + 1px line) */}
      {items.map((section) => (
        <React.Fragment key={section.key}>
          <DropdownMenuSeparator />
          {section.items.map((item) => (
            <DropdownMenuItem
              key={item.key}
              onSelect={item.onSelect}
              className={cn(
                "gap-xs",
                item.destructive && "text-destructive focus:text-destructive",
              )}
            >
              {item.icon && <span className="size-md shrink-0 [&_svg]:size-md">{item.icon}</span>}
              <span className="flex-1 truncate">{item.label}</span>
              {item.decoration && (
                <span className="size-md shrink-0 text-muted-foreground [&_svg]:size-md">{item.decoration}</span>
              )}
            </DropdownMenuItem>
          ))}
        </React.Fragment>
      ))}
    </div>
  )
}

// ─── DropdownAccount (full) ─────────────────────────────────────────────────

// Figma componentPropertyDefinitions: { logIn: "true" } — single VARIANT axis with 1 value.
// Preserved as prop per 100% sync rule (always renders the logged-in state).
type DropdownAccountLogIn = "true"

type DropdownAccountProps = DropdownAccountContentProps & {
  /** Figma `logIn` axis — single value "true" (component represents the logged-in dropdown). */
  logIn?: DropdownAccountLogIn
  /** Avatar size used in the trigger. */
  triggerSize?: "sm" | "md" | "lg"
  /** Controlled open state. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Where to anchor the popover. */
  align?: "start" | "center" | "end"
  side?: "top" | "right" | "bottom" | "left"
}

function DropdownAccount({
  logIn = "true",
  triggerSize = "lg",
  open,
  onOpenChange,
  align = "end",
  side = "bottom",
  ...content
}: DropdownAccountProps) {
  // Bound to Foundation: sm = size-xl (24px), md = size-2xl (32px), lg = size-3xl (40px)
  // Default `lg` matches Topbar Avatar (Figma: value=text, size=md, roundnessType=round → 40×40)
  const sizeClass =
    triggerSize === "sm" ? "size-xl" : triggerSize === "md" ? "size-2xl" : "size-3xl"
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Account"
          data-login={logIn}
          className="flex items-center rounded-full focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <Avatar className={sizeClass}>
            {content.avatarSrc && <AvatarImage src={content.avatarSrc} alt={content.name} />}
            <AvatarFallback className="typo-paragraph-sm-medium">{content.initials ?? "CN"}</AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      {/* Figma DropdownAccountManagement: 236×280. Width bound to Foundation token --spacing-abs-59 (236px) */}
      <DropdownMenuContent align={align} side={side} className="w-[236px] p-2xs">
        <DropdownAccountContent {...content} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export {
  DropdownAccount,
  DropdownAccountContent,
  DEFAULT_SECTIONS as DROPDOWN_ACCOUNT_DEFAULT_SECTIONS,
  type DropdownAccountProps,
  type DropdownAccountContentProps,
  type DropdownAccountLogIn,
}
