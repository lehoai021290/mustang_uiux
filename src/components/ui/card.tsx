import * as React from "react"
import { ChevronLeft, ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * SprouX Card
 *
 * Figma: [SprouX - DS] Foundation & Component
 *   Card      (179:29234): spacing ("0px"|"16px"|"24px"|"32px"), showTitle
 *   CardInner (2108:2660): spacing ("16px"|"24px"), height ("hug-content"|"fixed")
 *   TitleCard (2575:5379): showBack, showBadge, showDecorationRight, showDescription
 *
 * spacing prop cascades via CardContext to Header / Content / Footer / TitleCard.
 */

type CardSpacing = "0px" | "16px" | "24px" | "32px"
type CardInnerSpacing = "16px" | "24px"

const spacingMap: Record<CardSpacing, string> = {
  "0px":  "p-0",
  "16px": "p-md",
  "24px": "p-xl",
  "32px": "p-2xl",
}

const CardContext = React.createContext<{ spacing: CardSpacing }>({ spacing: "16px" })

function Card({
  className,
  spacing = "16px",
  height = "hug-content",
  ...props
}: React.ComponentProps<"div"> & {
  spacing?: CardSpacing
  height?: "hug-content" | "fixed"
}) {
  return (
    <CardContext.Provider value={{ spacing }}>
      <div
        data-slot="card"
        className={cn(
          "rounded-lg border border-border bg-card text-card-foreground",
          height === "fixed" && "h-[168px]",
          className
        )}
        {...props}
      />
    </CardContext.Provider>
  )
}

/**
 * CardInner — inner body container.
 * Figma: bg-card-subtle, no border, spacing "16px"|"24px", height "hug-content"|"fixed"
 */
function CardInner({
  className,
  spacing = "16px",
  height = "hug-content",
  ...props
}: React.ComponentProps<"div"> & {
  spacing?: CardInnerSpacing
  height?: "hug-content" | "fixed"
}) {
  return (
    <CardContext.Provider value={{ spacing }}>
      <div
        data-slot="card-inner"
        className={cn(
          "rounded-lg bg-card-subtle text-card-subtle-foreground",
          height === "fixed" && "h-[168px]",
          className
        )}
        {...props}
      />
    </CardContext.Provider>
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  const { spacing } = React.useContext(CardContext)
  return (
    <div
      data-slot="card-header"
      className={cn("flex flex-col gap-2xs pb-0", spacingMap[spacing], className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("typo-paragraph-sm-semibold text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("typo-paragraph-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  const { spacing } = React.useContext(CardContext)
  return (
    <div
      data-slot="card-content"
      className={cn(spacingMap[spacing], className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  const { spacing } = React.useContext(CardContext)
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center pt-0", spacingMap[spacing], className)}
      {...props}
    />
  )
}

/**
 * TitleCard — card header with full Figma prop support.
 * Figma: TitleCard (2575:5379)
 *
 * Props:
 *   title             — title text (required)
 *   description       — description below title (Figma showDescription)
 *   badge             — ReactNode next to title, e.g. <Badge>(Figma showBadge)
 *   showBack          — renders ChevronLeft back button (Figma showBack)
 *   onBack            — click handler for back button
 *   showDecorationRight — renders right icon slot (Figma showDecorationRight)
 *   rightDecoration   — custom right icon, defaults to ChevronDown
 *   spacing           — override spacing from CardContext ("16px"|"24px")
 *
 * Usage:
 *   <Card spacing="16px">
 *     <TitleCard
 *       title="Settings"
 *       showBack onBack={goBack}
 *       badge={<Badge variant="success">Active</Badge>}
 *       showDecorationRight
 *       description="Manage your account"
 *     />
 *     <CardContent>...</CardContent>
 *   </Card>
 */
function CardTitleSection({
  className,
  title,
  description,
  badge,
  showBack = false,
  onBack,
  showDecorationRight = false,
  rightDecoration,
  spacing: spacingProp,
  ...props
}: React.ComponentProps<"div"> & {
  title: React.ReactNode
  description?: React.ReactNode
  badge?: React.ReactNode
  showBack?: boolean
  onBack?: () => void
  showDecorationRight?: boolean
  rightDecoration?: React.ReactNode
  spacing?: CardInnerSpacing
}) {
  const { spacing: ctxSpacing } = React.useContext(CardContext)
  const spacing = spacingProp ?? (ctxSpacing === "24px" ? "24px" : "16px")
  const pad = spacing === "24px" ? "p-xl" : "p-md"

  return (
    <div
      data-slot="title-card"
      className={cn("flex items-start shrink-0 w-full pb-0", pad, showBack && "gap-xs", className)}
      {...props}
    >
      {showBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="flex items-center justify-center size-8 shrink-0 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="size-4" />
        </button>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Title row */}
        <div className="flex items-center min-h-8 gap-xs">
          <div className="flex-1 flex items-center gap-xs min-w-0">
            <span className="typo-paragraph-sm-semibold text-muted-foreground truncate">
              {title}
            </span>
            {badge}
          </div>
          {showDecorationRight && (
            <div className="flex items-center justify-center size-5 shrink-0 text-muted-foreground">
              {rightDecoration ?? <ChevronDown className="size-4" />}
            </div>
          )}
        </div>

        {/* Description */}
        {description && (
          <p className="typo-paragraph-sm text-muted-foreground">{description}</p>
        )}
      </div>
    </div>
  )
}

export {
  Card,
  CardInner,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  CardTitleSection,
}
