import * as React from "react"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * IconMastercard — 20×14px payment card icon (Figma: icons/external, 2191:3413)
 * Uses useId to ensure unique clipPath IDs when multiple instances render.
 */
function IconMastercard({ className }: { className?: string }) {
  const uid = React.useId()
  return (
    <svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Card shell — CSS variable via style prop */}
      <rect x="0.25" y="0.25" width="19.5" height="13.5" rx="2" fill="white" style={{ stroke: 'var(--border)' }} strokeWidth="0.5" />
      <defs>
        <clipPath id={`mc-${uid}`}>
          <circle cx="12" cy="7" r="4" />
        </clipPath>
      </defs>
      <circle cx="8" cy="7" r="4" fill="#EB001B" />
      <circle cx="12" cy="7" r="4" fill="#F79E1B" />
      <circle cx="8" cy="7" r="4" fill="#FF5F00" clipPath={`url(#mc-${uid})`} />
    </svg>
  )
}

/**
 * IconVisa — 20×14px payment card icon (Figma: icons/external, 2191:3413)
 */
function IconVisa({ className }: { className?: string }) {
  return (
    <svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <rect x="0.25" y="0.25" width="19.5" height="13.5" rx="2" fill="white" style={{ stroke: 'var(--border)' }} strokeWidth="0.5" />
      <text x="10" y="9" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#1A1F71" fontFamily="Arial, sans-serif" letterSpacing="0.3">VISA</text>
    </svg>
  )
}

/**
 * IconCardDefault — 20×14px generic payment card placeholder
 */
function IconCardDefault({ className }: { className?: string }) {
  return (
    <svg width="20" height="14" viewBox="0 0 20 14" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <rect x="0.25" y="0.25" width="19.5" height="13.5" rx="2" style={{ fill: 'var(--card)', stroke: 'var(--border)' }} strokeWidth="0.5" />
      <rect x="2" y="5" width="6" height="3.5" rx="1" style={{ fill: 'var(--muted-foreground)' }} opacity="0.35" />
    </svg>
  )
}

/**
 * SprouX Decoration Input
 *
 * Figma: [SprouX - DS] Foundation & Component (node 4755:1968)
 *
 * Polymorphic decoration slot used inside Input fields (left and right).
 * Subset of Right Decoration types, tailored for input context.
 *
 * Type variants:
 *   icon         — Single icon (16px) in p-[2px] wrapper
 *   text         — Text in foreground color (typo-paragraph-sm)
 *   text-muted   — Text in muted-foreground color (typo-paragraph-sm)
 *   icon-muted   — Icon in muted-foreground, size-lg padded
 *   avatar       — Pass <Avatar> component
 *   text-button  — Pass <TextButton> component
 *   payment-card — Payment card icons in flex row (gap-3xs)
 */

const decorationInputVariants = cva(
  "shrink-0 flex items-center relative",
  {
    variants: {
      type: {
        "icon": "justify-center size-lg p-0",
        "text": "flex-col h-lg justify-center typo-paragraph-sm text-foreground",
        "text-muted": "flex-col h-lg justify-center typo-paragraph-sm text-muted-foreground",
        "icon-muted": "justify-center size-lg p-0 text-muted-foreground",
        "avatar": "",
        "text-button": "flex-col h-lg justify-center",
        "payment-card": "gap-3xs",
      },
    },
    defaultVariants: {
      type: "icon",
    },
  }
)

type DecorationInputType =
  | "icon"
  | "text"
  | "text-muted"
  | "icon-muted"
  | "avatar"
  | "text-button"
  | "payment-card"

type DecorationInputProps = {
  type?: DecorationInputType
  children: React.ReactNode
  className?: string
}

function DecorationInput({
  type = "icon",
  children,
  className,
}: DecorationInputProps) {
  return (
    <div
      data-slot="decoration-input"
      className={cn(decorationInputVariants({ type }), className)}
    >
      {children}
    </div>
  )
}

export {
  DecorationInput,
  decorationInputVariants,
  IconMastercard,
  IconVisa,
  IconCardDefault,
  type DecorationInputProps,
  type DecorationInputType,
}
