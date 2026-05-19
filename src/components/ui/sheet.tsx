import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { cva, type VariantProps } from "class-variance-authority"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * SprouX Sheet
 *
 * Figma: [SprouX - DS] Foundation & Component
 *   Props: scrollable (boolean), side ("right"|"left"|"top"|"bottom")
 *
 * scrollable=false (default): standard layout, content flows naturally.
 * scrollable=true: header/footer fixed, SheetBody scrolls.
 *
 *   <SheetContent scrollable>
 *     <SheetHeader><SheetTitle>Title</SheetTitle></SheetHeader>
 *     <SheetBody>long content...</SheetBody>
 *     <SheetFooter><Button>Save</Button></SheetFooter>
 *   </SheetContent>
 */

const SheetScrollableContext = React.createContext(false)

function Sheet(props: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger(props: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetPortal(props: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetClose(props: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-backdrop data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        className
      )}
      {...props}
    />
  )
}

const sheetVariants = cva(
  "fixed z-50 flex flex-col bg-card shadow-sm transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out",
  {
    variants: {
      side: {
        top:    "inset-x-0 top-0 border-b border-border data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
        bottom: "inset-x-0 bottom-0 border-t border-border data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
        left:   "inset-y-0 left-0 h-full w-3/4 border-r border-border sm:max-w-sm data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left",
        right:  "inset-y-0 right-0 h-full w-3/4 border-l border-border sm:max-w-sm data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right",
      },
    },
    defaultVariants: { side: "right" },
  }
)

function SheetContent({
  className,
  children,
  side = "right",
  scrollable = false,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> &
  VariantProps<typeof sheetVariants> & {
    scrollable?: boolean
  }) {
  return (
    <SheetScrollableContext.Provider value={scrollable}>
      <SheetPortal>
        <SheetOverlay />
        <DialogPrimitive.Content
          data-slot="sheet-content"
          className={cn(
            sheetVariants({ side }),
            scrollable ? "overflow-hidden" : "p-md gap-md",
            className
          )}
          {...props}
        >
          {children}
          <DialogPrimitive.Close
            data-slot="sheet-close"
            className="absolute right-md top-md size-[24px] flex items-center justify-center p-3xs rounded-sm opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:pointer-events-none data-[state=open]:bg-muted"
          >
            <X className="size-md" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </SheetPortal>
    </SheetScrollableContext.Provider>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  const scrollable = React.useContext(SheetScrollableContext)
  return (
    <div
      data-slot="sheet-header"
      className={cn(
        "flex flex-col gap-xs text-left",
        scrollable && "p-md border-b border-border shrink-0",
        className
      )}
      {...props}
    />
  )
}

/** SheetBody — scrollable content area (use only with scrollable=true) */
function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  const scrollable = React.useContext(SheetScrollableContext)
  return (
    <div
      data-slot="sheet-body"
      className={cn(
        "flex-1",
        scrollable && "overflow-y-auto p-md",
        className
      )}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  const scrollable = React.useContext(SheetScrollableContext)
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "flex flex-col-reverse sm:flex-row sm:justify-end sm:gap-xs",
        scrollable ? "p-md border-t border-border shrink-0" : "mt-auto",
        className
      )}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="sheet-title"
      className={cn("typo-heading-4 text-foreground", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="sheet-description"
      className={cn("typo-paragraph-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

/** Shared class config — single source of truth for component + docs preview */
const sheetClassNames = {
  base: "flex flex-col bg-card shadow-sm",
  nonScrollable: "p-md gap-md",
  scrollable: "overflow-hidden",
  sideBorder: {
    top:    "border-b border-border",
    bottom: "border-t border-border",
    left:   "border-r border-border",
    right:  "border-l border-border",
  },
  close:       "absolute right-md top-md size-[24px] flex items-center justify-center p-3xs rounded-sm opacity-70",
  header:      "flex flex-col gap-xs text-left",
  footer:      "mt-auto flex flex-col-reverse sm:flex-row sm:justify-end sm:gap-xs",
  title:       "typo-heading-4 text-foreground",
  description: "typo-paragraph-sm text-muted-foreground",
}

export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetBody,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  sheetClassNames,
}
