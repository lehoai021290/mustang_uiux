import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Menu, CircleHelp, Search as SearchIcon, X, Check, Monitor, Smartphone } from "lucide-react"

import { cn } from "@/lib/utils"
import { Logo } from "@/components/ui/logo"
import { Button, IconButton } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Search } from "@/components/ui/search"
import { Separator } from "@/components/ui/separator"
import { HelpText } from "@/components/ui/help-text"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

/**
 * SprouX Top Bar
 *
 * Figma:
 *   - Topbar         (2460:4642) — 12 variants × breakpoint × role × screen
 *   - TopbarSetup    (2321:1380) — 9  variants × breakpoint × value (choose-option/logo-only/setup)
 *   - TopbarBuidler  (2245:472)  — 3  variants × variant (lp-header/live-preview-header/lp-header-after-verified)
 *                                  (NOTE: Figma name has typo "Buidler" — preserved verbatim per 100% sync rule)
 *
 * Three exports cover the three component sets. Each is composable via slot props
 * so consumers can override left/center/right content without rewriting layout.
 *
 * Layout spec (Figma 1:1):
 *   - height 60px (h-2-3xl), border-b, bg-card
 *   - desktop: px-2xl (32), gap-2xl (32)
 *   - tablet:  px-xl  (24), gap-xl  (24)
 *   - mobile:  px-md  (16), gap-md  (16)
 *
 * Role/screen presets (Topbar):
 *   role="creator"   → Logo + ghost Button "Discover"     + IconButton(CircleHelp) + Avatar
 *   role="backer"    → Logo + Search + ghost Button "For creators" + IconButton + Avatar
 *   role="guest"     → Logo + Search + IconButton + ButtonGroup ("Log in" + "Sign up")
 *   screen="setting" → Logo + outline Button "Exit"  (overrides role)
 *
 * Mobile breakpoint (Figma 1:1):
 *   - mobile creator      → IconMenu (24×24) + LogoSprouX value=logo-only (24×24)
 *   - mobile backer/guest → LogoSprouX value=logo-only ONLY (NO menu icon) +
 *                           standalone Search IconButton between Left and Right
 *   - mobile setting      → LogoSprouX value=horizontal (full)
 */

// ─── Topbar ─────────────────────────────────────────────────────────────────

// All dims bound to Foundation tokens:
//   Height = --layout-sidebar-top-height (60px)
//   Padding L/R + Section gap track breakpoint:
//     desktop  → 32 (px-2xl, gap-2xl)   tablet → 24 (px-xl, gap-xl)   mobile → 16 (px-md, gap-md)
const topbarVariants = cva(
  "flex items-center w-full bg-card border-b border-border h-[var(--layout-sidebar-top-height)]",
  {
    variants: {
      breakpoint: {
        desktop: "px-2xl gap-2xl",
        tablet: "px-xl gap-xl",
        mobile: "px-md gap-md",
      },
    },
    defaultVariants: { breakpoint: "desktop" },
  },
)

// Match Figma `role` variantOptions exactly: creator | all-roles | backer | guest.
// `all-roles` is only meaningful in combination with `screen=setting` (Figma uses it
// to indicate "renders for any role"). Functionally equivalent to creator/backer/guest
// when screen=setting since Setting layout is role-agnostic.
type TopbarRole = "creator" | "all-roles" | "backer" | "guest"
type TopbarScreen = "depend-on-context" | "setting"

type TopbarProps = Omit<React.ComponentProps<"header">, "role"> &
  VariantProps<typeof topbarVariants> & {
    /** Figma `role` axis. Selects the right-section preset. */
    role?: TopbarRole
    /** Figma `screen` axis. `setting` overrides role with a minimal Exit-only bar. */
    screen?: TopbarScreen
    /** User initials shown in the avatar (creator/backer only). */
    initials?: string
    /** Search placeholder (backer/guest only). */
    searchPlaceholder?: string
    /** Search value (controlled). */
    searchValue?: string
    /** Search change handler. */
    onSearchChange?: (value: string) => void
    /** Click handlers — slot in app navigation. */
    onLogoClick?: () => void
    onMenuClick?: () => void
    onAvatarClick?: () => void
    onHelpClick?: () => void
    onActionClick?: () => void
    onLoginClick?: () => void
    onSignUpClick?: () => void
    onExitClick?: () => void
    onSearchIconClick?: () => void
    /**
     * Override ANY section. When provided, the corresponding preset is bypassed.
     */
    leftSlot?: React.ReactNode
    centerSlot?: React.ReactNode
    rightSlot?: React.ReactNode
  }

function Topbar({
  className,
  breakpoint,
  role = "creator",
  screen = "depend-on-context",
  initials = "CN",
  searchPlaceholder = "Search campaigns",
  searchValue,
  onSearchChange,
  onLogoClick,
  onMenuClick,
  onAvatarClick,
  onHelpClick,
  onActionClick,
  onLoginClick,
  onSignUpClick,
  onExitClick,
  onSearchIconClick,
  leftSlot,
  centerSlot,
  rightSlot,
  ...props
}: TopbarProps) {
  const bp = breakpoint ?? "desktop"
  const isMobile = bp === "mobile"
  const isSetting = screen === "setting"
  const showSearch = !isSetting && (role === "backer" || role === "guest")

  // ── Left section (per Figma per-role spec) ────────────────────────────────
  // Figma:
  //   mobile creator      → IconMenu (24) + LogoSprouX value=logo-only (24)
  //   mobile backer/guest → LogoSprouX value=logo-only (24)  (NO menu icon)
  //   mobile setting      → LogoSprouX value=horizontal (108)
  //   desktop/tablet ALL  → LogoSprouX value=horizontal (108)
  const left = leftSlot ?? (() => {
    if (isMobile && role === "creator" && !isSetting) {
      return (
        <div className="flex items-center gap-md shrink-0">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open menu"
            className="flex items-center justify-center size-xl text-foreground"
          >
            <Menu className="size-xl" />
          </button>
          <button type="button" onClick={onLogoClick} aria-label="SprouX home" className="flex items-center">
            <Logo variant="logo-only" />
          </button>
        </div>
      )
    }
    if (isMobile && !isSetting) {
      // backer / guest mobile: just the logo-only mark
      return (
        <button type="button" onClick={onLogoClick} aria-label="SprouX home" className="flex items-center shrink-0">
          <Logo variant="logo-only" />
        </button>
      )
    }
    return (
      <button type="button" onClick={onLogoClick} aria-label="SprouX home" className="flex items-center shrink-0">
        <Logo variant="horizontal" />
      </button>
    )
  })()

  // ── Search IconButton (mobile backer/guest only — sibling between Left & Right) ──
  // Figma renders this as a standalone top-level item, NOT inside Right group.
  const searchIconButton = (isMobile && (role === "backer" || role === "guest") && !isSetting) ? (
    <IconButton round variant="ghost" size="lg" aria-label="Search" onClick={onSearchIconClick}>
      <SearchIcon />
    </IconButton>
  ) : null

  // ── Center section ───────────────────────────────────────────────────────
  // Desktop/tablet only — backer/guest get a full-width Search input.
  // When no center is rendered, a flex-1 spacer is inserted to right-align Right.
  const center = centerSlot ?? (
    showSearch && !isMobile ? (
      <div className="flex-1 min-w-0">
        <Search
          size="lg"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange?.(e.target.value)}
        />
      </div>
    ) : null
  )

  // ── Right section ────────────────────────────────────────────────────────
  // Figma per-role Right content:
  //   creator             → Button "Discover" (ghost-sm) + IconButton(CircleHelp) + Avatar
  //   backer              → Button "For creators" (ghost-sm) + IconButton(CircleHelp) + Avatar
  //   guest               → IconButton(CircleHelp) + ButtonGroup ["Log in" ghost-sm + "Sign up" default-sm]
  //   setting (all roles) → Button "Exit" (outline-md)
  // Internal gap = 8 (gap-xs) for non-setting; setting Right has only 1 button.
  const right = rightSlot ?? (() => {
    if (isSetting) {
      return <Button variant="outline" size="md" onClick={onExitClick}>Exit</Button>
    }

    const helpButton = (
      <IconButton round variant="ghost" size="lg" aria-label="Help" onClick={onHelpClick}>
        <CircleHelp />
      </IconButton>
    )

    if (role === "guest") {
      return (
        <div className="flex items-center gap-xs shrink-0">
          {helpButton}
          <div className="flex items-center gap-xs">
            <Button variant="ghost" size="sm" onClick={onLoginClick}>Log in</Button>
            <Button variant="default" size="sm" onClick={onSignUpClick}>Sign up</Button>
          </div>
        </div>
      )
    }

    // creator / backer
    const actionLabel = role === "backer" ? "For creators" : "Discover"
    return (
      <div className="flex items-center gap-xs shrink-0">
        <Button variant="ghost" size="sm" onClick={onActionClick}>{actionLabel}</Button>
        {helpButton}
        <button type="button" onClick={onAvatarClick} aria-label="Account" className="flex items-center rounded-full">
          {/* Avatar default = size-3xl (40px) per Figma `value=text, size=md, roundnessType=round` */}
          <Avatar>
            <AvatarFallback className="typo-paragraph-sm-medium">{initials}</AvatarFallback>
          </Avatar>
        </button>
      </div>
    )
  })()

  // When NO center, push Right to far edge with `ml-auto`.
  // When center exists, it has flex-1 which already pushes Right naturally.
  // This avoids the extra root-gap that an explicit spacer would introduce
  // (mobile creator at exact 375 width: Left(64) + 16gap + Right(263) = 343 + 32 padding = 375 ✓)
  const rightWrapped = right && !center ? (
    <div className="ml-auto flex items-center" data-slot="topbar-right">{right}</div>
  ) : right ? (
    <div className="flex items-center" data-slot="topbar-right">{right}</div>
  ) : null

  return (
    <header
      data-slot="topbar"
      data-breakpoint={bp}
      data-role={role}
      data-screen={screen}
      className={cn(topbarVariants({ breakpoint: bp }), className)}
      {...props}
    >
      {left}
      {searchIconButton}
      {center}
      {rightWrapped}
    </header>
  )
}

// ─── TopbarSetup ────────────────────────────────────────────────────────────
// Figma 2321:1380 — 3 values × 3 breakpoints
// value=choose-option : Logo + outline Button
// value=logo-only     : Logo only
// value=setup         : Logo + Separator + Campaign Name + ProcessIndicator slot + outline Button

type TopbarSetupValue = "choose-option" | "logo-only" | "setup"

type TopbarSetupProps = Omit<React.ComponentProps<"header">, "value"> &
  VariantProps<typeof topbarVariants> & {
    /** Figma `value` axis. */
    value?: TopbarSetupValue
    /** Setup mode: campaign name shown after logo separator. */
    campaignName?: string
    /** Setup mode: ProcessIndicator slot (use `<ProcessIndicatorSetup>`). */
    indicator?: React.ReactNode
    /** Exit button label. */
    exitLabel?: string
    onExitClick?: () => void
    onLogoClick?: () => void
    /** Override the entire right section. */
    rightSlot?: React.ReactNode
  }

function TopbarSetup({
  className,
  breakpoint,
  value = "choose-option",
  campaignName = "Campaign name",
  indicator,
  exitLabel = "Exit",
  onExitClick,
  onLogoClick,
  rightSlot,
  ...props
}: TopbarSetupProps) {
  const bp = breakpoint ?? "desktop"
  const isMobile = bp === "mobile"
  const isSetup = value === "setup"

  return (
    <header
      data-slot="topbar-setup"
      data-breakpoint={bp}
      data-value={value}
      className={cn(topbarVariants({ breakpoint: bp }), className)}
      {...props}
    >
      {/* Left: Logo + (Setup: separator + campaign name in padded frame) */}
      <div className="flex items-center gap-md shrink-0 min-w-0">
        {!(isSetup && isMobile) && (
          <button type="button" onClick={onLogoClick} aria-label="SprouX home" className="flex items-center shrink-0">
            <Logo variant="horizontal" />
          </button>
        )}
        {isSetup && (
          <>
            {/* Figma Separator/Vertical 1×16 — only desktop/tablet (mobile hides logo entirely) */}
            {!isMobile && <Separator orientation="vertical" className="h-md" />}
            {/* Figma Campaign Name frame: padding 4/4/4/4, contains the campaign title */}
            <div className="p-3xs min-w-0">
              <span className="typo-paragraph-base-semibold text-foreground truncate block">{campaignName}</span>
            </div>
          </>
        )}
      </div>

      {/* Right: indicator (setup) + Exit button (choose-option/setup); empty for logo-only */}
      {value !== "logo-only" && (
        rightSlot ?? (
          <div className="flex items-center gap-md ml-auto shrink-0">
            {isSetup && indicator}
            <Button variant="outline" size="md" onClick={onExitClick}>{exitLabel}</Button>
          </div>
        )
      )}
    </header>
  )
}

// ─── TopbarBuidler ──────────────────────────────────────────────────────────
// Figma 2245:472 — 3 variants (1280×60). Figma name preserves typo "Buidler"
// per 100% sync rule. Figma componentPropertyDefinitions has 2 VARIANT axes:
//   variant     → 3 values (lp-header / live-preview-header / lp-header-after-verified)
//   breakpoint  → 1 value  (desktop) — single-value axis reserved for future expansion
//
//   variant=lp-header                — Builder edit mode:
//     Left  : Close (X) IconButton + Title text "Edit landing page"
//     Right : HelpText "Saved X ago" + ButtonGroup [Preview outline-md + Publish default-md]
//
//   variant=live-preview-header      — Live preview mode:
//     Left  : Centered title "Live preview" (full width)
//     Right : TabsList size=sm, content=icon, 2-parts (desktop/mobile device toggle)
//
//   variant=lp-header-after-verified — Builder edit mode after publish/verify:
//     Left  : Close (X) IconButton + Title text "Edit landing page"
//     Right : ButtonGroup [Preview outline-md + "Save & publish" default-md]

type TopbarBuidlerVariant = "lp-header" | "live-preview-header" | "lp-header-after-verified"

// Figma componentPropertyDefinitions has 2 VARIANT axes — sync 100%:
//   variant     → 3 values (lp-header / live-preview-header / lp-header-after-verified)
//   breakpoint  → 1 value  (desktop)  — reserved for future tablet/mobile expansion
type TopbarBuidlerBreakpoint = "desktop"

type TopbarBuidlerProps = Omit<React.ComponentProps<"header">, "title"> & {
  /** Figma `variant` axis — value enum exact per Figma componentPropertyDefinitions. */
  variant?: TopbarBuidlerVariant
  /** Figma `breakpoint` axis — currently single-value "desktop". Reserved for future expansion. */
  breakpoint?: TopbarBuidlerBreakpoint
  /** Left title text. Defaults vary by variant per Figma. */
  title?: string
  /** Saved-state hint shown in lp-header right (e.g. "Saved 2 minutes ago"). */
  savedStatus?: string
  /** Click handler for the close (X) button (lp-header / lp-header-after-verified). */
  onCloseClick?: () => void
  /** Click handler for Preview button. */
  onPreviewClick?: () => void
  /** Click handler for Publish button (lp-header) or View-live-page (lp-header-after-verified). */
  onPrimaryClick?: () => void
  /** Primary button label override (Figma defaults: "Save" for lp-header, "Save & publish" for after-verified). */
  primaryLabel?: string
  /** Active device tab for live-preview-header — "desktop" or "mobile". */
  device?: "desktop" | "mobile"
  /** Device tab change handler (live-preview-header only). */
  onDeviceChange?: (device: "desktop" | "mobile") => void
  /** Override the entire left section. */
  leftSlot?: React.ReactNode
  /** Override the entire right section. */
  rightSlot?: React.ReactNode
  className?: string
}

function TopbarBuidler({
  variant = "lp-header",
  breakpoint = "desktop",
  title,
  savedStatus = "Saved 2 minutes ago",
  onCloseClick,
  onPreviewClick,
  onPrimaryClick,
  primaryLabel,
  device = "desktop",
  onDeviceChange,
  leftSlot,
  rightSlot,
  className,
  ...props
}: TopbarBuidlerProps) {
  // ── Left section per variant ───────────────────────────────────────────────
  // Figma typography spec:
  //   lp-header / lp-header-after-verified  Group height 24 → typo-paragraph-base-semibold (16/24)
  //   live-preview-header                   Group height 20 → typo-paragraph-sm (14/20 regular)
  //                                          (status label, not page title — Figma uses regular weight)
  // Figma close button: 24×24 (`.Button Icon close` with `Type=Default`) → IconButton size="xs"
  const defaultTitle = variant === "live-preview-header" ? "Live preview" : "Edit landing page"
  const leftContent = leftSlot ?? (() => {
    if (variant === "live-preview-header") {
      // Figma: title LEFT-aligned (textAlignHorizontal=LEFT, Group primaryAxisAlignItems=MIN)
      // Regular weight 14/20 + mb-0 to avoid typo-paragraph margin-bottom bug
      return (
        <div className="flex-1 flex items-center min-w-0">
          <span className="typo-paragraph-sm text-foreground truncate mb-0">{title ?? defaultTitle}</span>
        </div>
      )
    }
    // lp-header / lp-header-after-verified: Close (X 24×24) + Title (16/24)
    return (
      <div className="flex items-center gap-xs flex-1 min-w-0">
        <IconButton variant="ghost" size="xs" aria-label="Close" onClick={onCloseClick}>
          <X />
        </IconButton>
        <span className="typo-paragraph-base-semibold text-foreground truncate">{title ?? defaultTitle}</span>
      </div>
    )
  })()

  // ── Right section per variant ──────────────────────────────────────────────
  const rightContent = rightSlot ?? (() => {
    if (variant === "live-preview-header") {
      // TabsList icon 2-parts (desktop/mobile device toggle)
      return (
        <Tabs value={device} onValueChange={(v) => onDeviceChange?.(v as "desktop" | "mobile")}>
          <TabsList>
            <TabsTrigger value="desktop" aria-label="Desktop preview">
              <Monitor />
            </TabsTrigger>
            <TabsTrigger value="mobile" aria-label="Mobile preview">
              <Smartphone />
            </TabsTrigger>
          </TabsList>
        </Tabs>
      )
    }

    if (variant === "lp-header") {
      // Figma 1:1: HelpText "Saved 2 minutes ago" + ButtonGroup [Preview outline-md + Save default-md]
      // NOTE: HelpText uses `typo-paragraph-xs` which adds margin-bottom 12px.
      //   In a flex `items-center` row, this margin shifts visible content UPWARD off-center.
      //   Fix: `mb-0` removes the margin so HelpText visual aligns with button center.
      //   Also `items-center` (override default items-start) so icon vertical-centers with text.
      return (
        <div className="flex items-center gap-md shrink-0">
          {savedStatus && (
            <HelpText variant="default" showIcon icon={<Check />} className="mb-0 items-center">
              {savedStatus}
            </HelpText>
          )}
          <div className="flex items-center gap-xs">
            <Button variant="outline" size="md" onClick={onPreviewClick}>Preview</Button>
            <Button variant="default" size="md" onClick={onPrimaryClick}>{primaryLabel ?? "Save"}</Button>
          </div>
        </div>
      )
    }

    // lp-header-after-verified: ButtonGroup only (no saved status)
    // Figma 1:1: ButtonGroup [Preview outline-md + Save & publish default-md]
    return (
      <div className="flex items-center gap-xs shrink-0">
        <Button variant="outline" size="md" onClick={onPreviewClick}>Preview</Button>
        <Button variant="default" size="md" onClick={onPrimaryClick}>{primaryLabel ?? "Save & publish"}</Button>
      </div>
    )
  })()

  return (
    <header
      data-slot="topbar-buidler"
      data-variant={variant}
      data-breakpoint={breakpoint}
      className={cn(
        // Bind to Foundation: h --layout-sidebar-top-height (60px), px-2xl (32), gap-2xl (32) per Figma rootGap
        "flex items-center w-full bg-card border-b border-border h-[var(--layout-sidebar-top-height)] px-2xl gap-2xl",
        className,
      )}
      {...props}
    >
      {leftContent}
      {rightContent}
    </header>
  )
}

export {
  Topbar,
  TopbarSetup,
  TopbarBuidler,
  topbarVariants,
  type TopbarProps,
  type TopbarSetupProps,
  type TopbarBuidlerProps,
  type TopbarRole,
  type TopbarScreen,
  type TopbarSetupValue,
  type TopbarBuidlerVariant,
}
