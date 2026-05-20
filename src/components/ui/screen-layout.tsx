import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Topbar, TopbarSetup, TopbarBuidler } from "@/components/ui/topbar"
import type { TopbarRole } from "@/components/ui/topbar"
import { Loading, LoadingSpinner, LoadingTitle, LoadingDescription } from "@/components/ui/loading"

/**
 * SprouX Screen Layout family
 *
 * Figma page "Layout Grid" — 6 screen-level templates that compose a topbar +
 * optional sidebar + content area into a full responsive page shell. Each
 * template's prop API maps to Figma `componentPropertyDefinitions` 1:1.
 *
 * Templates:
 *   - ScreenSetup         (2268:5963)  — TopbarSetup + content (campaign setup wizard)
 *   - ScreenAuthorization (2334:7403)  — bare content, no chrome (login / signup)
 *   - ScreenMain          (2334:7404)  — Topbar + SidebarLeft + content (app chrome)
 *   - ScreenDiscovery     (4043:3554)  — Topbar + content (no sidebar — feed pages)
 *   - ScreenPageBuider    (2945:2354)  — TopbarBuidler + content (lp editor; Figma typo "Buider" preserved)
 *   - ScreenLoading       (3342:4833)  — TopbarSetup + centered loading content
 *
 * Common patterns:
 *   - Container is `min-h-screen` (or fixed via `height` style) for responsive flex
 *   - Topbar fixed 60px tall (--layout-sidebar-top-height token)
 *   - SidebarLeft 240px expanded / 60px collapsed (--layout-sidebar-left-width-*)
 *   - Main Content Area: `pb-xl` (24px) Figma default; max-width via `hasMaxWidth` prop
 *
 * All templates accept `children` for the content body. Override the chrome slots
 * (`topbar`, `sidebar`) when you need a different bar/menu instance.
 */

// ─── Shared types ───────────────────────────────────────────────────────────

export type ScreenBreakpoint = "large-desktop" | "desktop" | "tablet" | "mobile"

const screenBaseVariants = cva(
  // Common page shell — flex column, full viewport min-height, white bg
  "flex flex-col w-full min-h-screen bg-background",
  {
    variants: {
      breakpoint: {
        "large-desktop": "max-w-none",
        desktop: "max-w-none",
        tablet: "max-w-none",
        mobile: "max-w-none",
      },
    },
    defaultVariants: { breakpoint: "large-desktop" },
  },
)

// ─── ScreenSetup — Figma 2268:5963 ──────────────────────────────────────────
// componentPropertyDefinitions: breakpoint × body (INSTANCE_SWAP)

type ScreenSetupProps = React.ComponentProps<"div"> &
  VariantProps<typeof screenBaseVariants> & {
    /** TopbarSetup `value` prop (default "setup"). */
    setupValue?: "choose-option" | "logo-only" | "setup"
    /** Campaign name shown in TopbarSetup setup mode. */
    campaignName?: string
    /** ProcessIndicatorSetUp slot for TopbarSetup setup mode. */
    indicator?: React.ReactNode
    /** Override the entire topbar. */
    topbar?: React.ReactNode
    /** Page body content. */
    children?: React.ReactNode
  }

function ScreenSetup({
  className,
  breakpoint = "desktop",
  setupValue = "setup",
  campaignName,
  indicator,
  topbar,
  children,
  ...props
}: ScreenSetupProps) {
  return (
    <div
      data-slot="screen-setup"
      data-breakpoint={breakpoint ?? "desktop"}
      className={cn(screenBaseVariants({ breakpoint }), className)}
      {...props}
    >
      {topbar ?? (
        <TopbarSetup
          breakpoint={(breakpoint === "large-desktop" ? "desktop" : breakpoint) as "desktop" | "tablet" | "mobile"}
          value={setupValue}
          campaignName={campaignName}
          indicator={indicator}
        />
      )}
      <main data-slot="screen-content" className="flex-1 flex flex-col pb-xl">
        {children}
      </main>
    </div>
  )
}

// ─── ScreenAuthorization — Figma 2334:7403 ──────────────────────────────────
// componentPropertyDefinitions: breakpoint (desktop / tablet / mobile)
// Bare layout — no topbar, no sidebar. Centered content via Figma layout.

type ScreenAuthorizationProps = React.ComponentProps<"div"> &
  VariantProps<typeof screenBaseVariants> & {
    children?: React.ReactNode
  }

function ScreenAuthorization({
  className,
  breakpoint = "desktop",
  children,
  ...props
}: ScreenAuthorizationProps) {
  return (
    <div
      data-slot="screen-authorization"
      data-breakpoint={breakpoint ?? "desktop"}
      className={cn(screenBaseVariants({ breakpoint }), className)}
      {...props}
    >
      <main data-slot="screen-content" className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  )
}

// ─── ScreenMain — Figma 2334:7404 ───────────────────────────────────────────
// componentPropertyDefinitions: breakpoint × role(creator) × hasMaxWidth × expandMenu
// Layout: Topbar (top) + SidebarLeft (left, 240/60px) + Main content (right)

const screenMainContentVariants = cva(
  "flex-1 min-w-0 flex flex-col pb-xl",
  {
    variants: {
      hasMaxWidth: {
        true: "[&>*]:max-w-[var(--layout-screen-max-width-main)] [&>*]:mx-auto [&>*]:w-full",
        false: "",
      },
    },
    defaultVariants: { hasMaxWidth: false },
  },
)

type ScreenMainProps = React.ComponentProps<"div"> &
  VariantProps<typeof screenBaseVariants> & {
    /** Figma role axis (currently single value "creator" only). */
    role?: TopbarRole
    /** Apply --layout-screen-max-width-main (1200px) to inner content. */
    hasMaxWidth?: boolean
    /** Sidebar expanded (240px) vs collapsed (60px). On mobile, expanded = overlay. */
    expandMenu?: boolean
    /** Override the topbar slot (defaults to <Topbar />). */
    topbar?: React.ReactNode
    /** Override the sidebar slot. Pass null/false to hide. */
    sidebar?: React.ReactNode
    /** Page body content. */
    children?: React.ReactNode
  }

function ScreenMain({
  className,
  breakpoint = "large-desktop",
  role = "creator",
  hasMaxWidth = false,
  expandMenu = true,
  topbar,
  sidebar,
  children,
  ...props
}: ScreenMainProps) {
  const bp = breakpoint ?? "large-desktop"
  const isMobile = bp === "mobile"
  const tbBreakpoint = (bp === "large-desktop" ? "desktop" : bp) as "desktop" | "tablet" | "mobile"
  // Figma sidebar: 240px expanded / 60px collapsed (var(--layout-sidebar-left-width-*))
  // On mobile expandMenu=true → overlay (drawer); we render inline simplified for showcase
  const showSidebar = sidebar !== null && sidebar !== false && (!isMobile || expandMenu)
  const sidebarWidth = expandMenu
    ? "w-[var(--layout-sidebar-left-width-expand)]"
    : "w-[var(--layout-sidebar-left-width-collapse)]"

  return (
    <div
      data-slot="screen-main"
      data-breakpoint={bp}
      data-role={role}
      data-has-max-width={hasMaxWidth}
      data-expand-menu={expandMenu}
      className={cn(screenBaseVariants({ breakpoint: bp }), className)}
      {...props}
    >
      {topbar ?? <Topbar breakpoint={tbBreakpoint} role={role === "all-roles" ? "creator" : role} />}
      <div className="flex flex-1 min-h-0">
        {showSidebar && (
          // Positioning wrapper only — the Sidebar instance (also <aside>) provides bg + width.
          <div
            data-slot="screen-sidebar"
            className={cn(
              sidebarWidth,
              "shrink-0 border-r border-border",
              isMobile && "absolute inset-y-0 left-0 z-40", // mobile overlay
            )}
          >
            {sidebar}
          </div>
        )}
        <main
          data-slot="screen-content"
          className={cn(screenMainContentVariants({ hasMaxWidth }))}
        >
          {children}
        </main>
      </div>
    </div>
  )
}

// ─── ScreenDiscovery — Figma 4043:3554 ──────────────────────────────────────
// componentPropertyDefinitions: same as ScreenMain (breakpoint × role × hasMaxWidth × expandMenu)
// BUT no sidebar — full-width content under Topbar (feed / discovery pages)

type ScreenDiscoveryProps = React.ComponentProps<"div"> &
  VariantProps<typeof screenBaseVariants> & {
    role?: TopbarRole
    hasMaxWidth?: boolean
    /** expandMenu prop preserved for Figma 1:1 sync — currently unused (no sidebar in this template). */
    expandMenu?: boolean
    topbar?: React.ReactNode
    children?: React.ReactNode
  }

function ScreenDiscovery({
  className,
  breakpoint = "large-desktop",
  role = "creator",
  hasMaxWidth = false,
  expandMenu = true,
  topbar,
  children,
  ...props
}: ScreenDiscoveryProps) {
  const bp = breakpoint ?? "large-desktop"
  const tbBreakpoint = (bp === "large-desktop" ? "desktop" : bp) as "desktop" | "tablet" | "mobile"
  return (
    <div
      data-slot="screen-discovery"
      data-breakpoint={bp}
      data-role={role}
      data-has-max-width={hasMaxWidth}
      data-expand-menu={expandMenu}
      className={cn(screenBaseVariants({ breakpoint: bp }), className)}
      {...props}
    >
      {topbar ?? <Topbar breakpoint={tbBreakpoint} role={role === "all-roles" ? "creator" : role} />}
      <main
        data-slot="screen-content"
        className={cn(
          "flex-1 flex flex-col pb-xl",
          hasMaxWidth && "[&>*]:max-w-[var(--layout-screen-max-width-discovery)] [&>*]:mx-auto [&>*]:w-full",
        )}
      >
        {children}
      </main>
    </div>
  )
}

// ─── ScreenPageBuider — Figma 2945:2354 (typo "Buider" preserved per Figma) ─
// componentPropertyDefinitions: breakpoint (desktop / tablet only)
// Body layout: Left Toolbar (480px, bg-card, border) + Canvas Area (flex-1, transparent, min-w 800px)

type ScreenPageBuiderProps = React.ComponentProps<"div"> & {
  breakpoint?: "desktop" | "tablet"
  /** TopbarBuidler `variant` axis. */
  builderVariant?: "lp-header" | "live-preview-header" | "lp-header-after-verified"
  /** Override topbar. */
  topbar?: React.ReactNode
  /** Left toolbar slot (Figma "Left Toolbar" 480×740, bg-card with right border). Pass null/false to hide. */
  toolbar?: React.ReactNode
  /** Canvas content (Figma "Canvas Area" min-width 800, transparent — sits on screen bg-background). */
  children?: React.ReactNode
}

function ScreenPageBuider({
  className,
  breakpoint = "desktop",
  builderVariant = "lp-header",
  topbar,
  toolbar,
  children,
  ...props
}: ScreenPageBuiderProps) {
  const showToolbar = toolbar !== null && toolbar !== false
  return (
    <div
      data-slot="screen-page-buider"
      data-breakpoint={breakpoint}
      className={cn("flex flex-col w-full min-h-screen bg-background", className)}
      {...props}
    >
      {topbar ?? <TopbarBuidler variant={builderVariant} />}
      <div data-slot="screen-page-buider-body" className="flex flex-1 min-h-0">
        {showToolbar && (
          <aside
            data-slot="screen-page-buider-toolbar"
            className="w-[480px] shrink-0 flex flex-col bg-card border-r border-border"
          >
            {toolbar}
          </aside>
        )}
        <main
          data-slot="screen-content"
          className="flex-1 min-w-[800px] flex flex-col"
        >
          {children}
        </main>
      </div>
    </div>
  )
}

// ─── ScreenLoading — Figma 3342:4833 ────────────────────────────────────────
// Figma master body contains a Loading INSTANCE (max-w 768, variant=loading, centered).
// We auto-render that Loading instance — consumer overrides via children if needed.

type ScreenLoadingProps = React.ComponentProps<"div"> & {
  /** TopbarSetup `value` (default "setup"). */
  setupValue?: "choose-option" | "logo-only" | "setup"
  campaignName?: string
  indicator?: React.ReactNode
  topbar?: React.ReactNode
  /** Title shown in default Loading instance (Figma "Setting up your campaign…"). */
  loadingTitle?: React.ReactNode
  /** Description shown in default Loading instance (Figma "This usually takes a few seconds."). */
  loadingDescription?: React.ReactNode
  /** Override the default Loading instance. Pass any node to replace. */
  children?: React.ReactNode
}

function ScreenLoading({
  className,
  setupValue = "setup",
  campaignName,
  indicator,
  topbar,
  loadingTitle = "Setting up your campaign…",
  loadingDescription = "This usually takes a few seconds.",
  children,
  ...props
}: ScreenLoadingProps) {
  return (
    <div
      data-slot="screen-loading"
      className={cn("flex flex-col w-full min-h-screen bg-background", className)}
      {...props}
    >
      {topbar ?? <TopbarSetup value={setupValue} campaignName={campaignName} indicator={indicator} />}
      <main data-slot="screen-content" className="flex-1 flex flex-col items-center justify-center pb-xl">
        {/* Figma master: Loading instance (max-w 768) — auto-render unless overridden. */}
        {children ?? (
          <Loading className="max-w-[768px]">
            <LoadingSpinner />
            <LoadingTitle>{loadingTitle}</LoadingTitle>
            <LoadingDescription>{loadingDescription}</LoadingDescription>
          </Loading>
        )}
      </main>
    </div>
  )
}

export {
  ScreenSetup,
  ScreenAuthorization,
  ScreenMain,
  ScreenDiscovery,
  ScreenPageBuider,
  ScreenLoading,
  type ScreenSetupProps,
  type ScreenAuthorizationProps,
  type ScreenMainProps,
  type ScreenDiscoveryProps,
  type ScreenPageBuiderProps,
  type ScreenLoadingProps,
}
