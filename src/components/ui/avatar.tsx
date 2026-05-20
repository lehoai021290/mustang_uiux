import * as React from "react"
import * as AvatarPrimitive from "@radix-ui/react-avatar"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * SprouX Avatar
 *
 * Figma: [SprouX - DS] Foundation & Component (node 18:1398)
 *
 * Props:
 *   size          — "2xs"(20px) | "xs"(24px) | "sm"(32px) | "md"(40px)
 *   roundnessType — "round" | "round-rect"
 *
 * Content slots (maps to Figma value prop):
 *   value="picture" → <AvatarImage src="..." />
 *   value="text"    → <AvatarFallback>CN</AvatarFallback>
 *   value="icon"    → <AvatarIcon><IconUser /></AvatarIcon>
 */

type AvatarSize = "2xs" | "xs" | "sm" | "md"

const AvatarContext = React.createContext<{ size: AvatarSize }>({ size: "md" })

const avatarVariants = cva(
  "relative flex shrink-0 overflow-hidden border border-border bg-accent",
  {
    variants: {
      size: {
        "2xs": "size-size-xxxs",
        xs:   "size-size-xxs",
        sm:   "size-size-sm",
        md:   "size-size-lg",
      },
      roundnessType: {
        round:       "rounded-full",
        "round-rect": "",
      },
    },
    compoundVariants: [
      { size: "2xs", roundnessType: "round-rect", className: "rounded-sm" },
      { size: "xs",  roundnessType: "round-rect", className: "rounded-md" },
      { size: "sm",  roundnessType: "round-rect", className: "rounded-lg" },
      { size: "md",  roundnessType: "round-rect", className: "rounded-lg" },
    ],
    defaultVariants: {
      size:         "md",
      roundnessType: "round",
    },
  }
)

// Figma: initials font size varies by avatar size
const fallbackTextVariants = cva(
  "flex size-full items-center justify-center font-semibold text-foreground",
  {
    variants: {
      size: {
        "2xs": "text-[8px] tracking-[0.12px]",
        xs:   "text-xs tracking-[0.18px]",
        sm:   "typo-paragraph-sm-semibold",
        md:   "typo-paragraph-sm-semibold",
      },
    },
    defaultVariants: { size: "md" },
  }
)

// Figma: icon size varies by avatar size (md=24px, sm=20px, xs=16px, 2xs=12px)
const iconSizeMap: Record<AvatarSize, string> = {
  "2xs": "size-3",
  xs:   "size-4",
  sm:   "size-5",
  md:   "size-6",
}

function Avatar({
  className,
  size = "md",
  roundnessType,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> &
  VariantProps<typeof avatarVariants>) {
  return (
    <AvatarContext.Provider value={{ size: size ?? "md" }}>
      <AvatarPrimitive.Root
        data-slot="avatar"
        className={cn(avatarVariants({ size, roundnessType }), className)}
        {...props}
      />
    </AvatarContext.Provider>
  )
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full object-cover", className)}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  const { size } = React.useContext(AvatarContext)
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(fallbackTextVariants({ size }), className)}
      {...props}
    />
  )
}

// Figma value="icon" — wraps any icon and sizes it per avatar size
function AvatarIcon({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { size } = React.useContext(AvatarContext)
  return (
    <div
      data-slot="avatar-icon"
      className={cn(
        "absolute inset-0 flex items-center justify-center text-foreground",
        className
      )}
      {...props}
    >
      <span className={cn("flex items-center justify-center", iconSizeMap[size])}>
        {children}
      </span>
    </div>
  )
}

/**
 * AvatarStack — overlapping group of avatars.
 * Figma: AvatarStack node 22:9509
 *   size="sm" → 32px avatars, size="lg" → 40px avatars
 *   Overlap: -8px (mr-[-8px] on all except last)
 *   Ring: border border-background (1px) for visual separation
 */
function AvatarStack({
  className,
  size = "sm",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  size?: "sm" | "lg"
}) {
  const childArray = React.Children.toArray(children)
  const avatarSize = size === "lg" ? "md" : "sm"
  const wrapperSize = size === "lg" ? "size-size-lg" : "size-size-sm"

  return (
    <div
      data-slot="avatar-stack"
      className={cn("flex items-center", className)}
      {...props}
    >
      {childArray.map((child, i) => (
        <div
          key={i}
          className={cn(
            "relative rounded-full overflow-hidden shrink-0 border border-background",
            wrapperSize,
            i < childArray.length - 1 && "-mr-2"
          )}
        >
          {React.isValidElement(child)
            ? React.cloneElement(
                child as React.ReactElement<React.ComponentProps<typeof Avatar>>,
                {
                  size: avatarSize,
                  className: cn(
                    "absolute -inset-px size-auto rounded-full",
                    (child.props as React.ComponentProps<typeof Avatar>).className
                  ),
                }
              )
            : child}
        </div>
      ))}
    </div>
  )
}

export { Avatar, AvatarImage, AvatarFallback, AvatarIcon, AvatarStack, avatarVariants }
