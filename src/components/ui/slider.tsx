import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"

import { cn } from "@/lib/utils"

/**
 * SprouX Slider
 *
 * Figma: [SprouX - DS] Foundation & Component
 *
 * Range input supporting single and dual thumb.
 * Orientation: horizontal | vertical
 * Track height: 6px, Thumb: 14×14px
 * States: default | focus | disabled
 */
function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  showTooltip = false,
  onValueChange,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  showTooltip?: boolean
}) {
  const initialValue = (value ?? defaultValue ?? [min]) as number[]
  const [displayValue, setDisplayValue] = React.useState<number[]>(initialValue)

  const thumbValues = value !== undefined ? (value as number[]) : displayValue
  const orientation = (props.orientation ?? "horizontal") as string

  const handleValueChange = (val: number[]) => {
    setDisplayValue(val)
    onValueChange?.(val)
  }

  // Radix thumbInBoundsOffset: 7*(1-pct/50)
  const toPercent = (val: number) => ((val - min) / (max - min)) * 100
  const inBoundsOffset = (pct: number) => 7 * (1 - pct / 50)

  const thumbClass =
    "block size-[14px] rounded-full border border-foreground bg-background transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      onValueChange={handleValueChange}
      className={cn(
        "relative flex w-full touch-none select-none items-center data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-60 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-full bg-accent-selected data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
        />
      </SliderPrimitive.Track>

      {showTooltip && thumbValues.map((val, i) => {
        const pct = toPercent(val)
        const offset = inBoundsOffset(pct)

        if (orientation === "vertical") {
          // height:0 anchor at Radix thumb's bottom-edge position.
          // Inner span uses translateY(-50%) to self-center — works for any bubble height.
          return (
            <div
              key={`tip-${i}`}
              aria-hidden
              className="pointer-events-none absolute z-50"
              style={{
                bottom: `calc(${pct}% + ${offset.toFixed(1)}px)`,
                right: "100%",
                height: 0,
                overflow: "visible",
                transform: "translateX(-14px)",
              }}
            >
              <span
                className="relative block whitespace-nowrap rounded-lg bg-popover px-xs py-2xs typo-paragraph-xs text-popover-foreground"
                style={{ transform: "translateY(-50%)", filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.25))" }}
              >
                {val}
                <svg width="6" height="12" viewBox="0 0 6 12" className="fill-popover absolute"
                  style={{ left: "100%", top: "50%", transform: "translateY(-50%)" }}>
                  <path d="M0 0 L6 6 L0 12 Z" />
                </svg>
              </span>
            </div>
          )
        }

        // Horizontal: height:0 anchor at Radix thumb's left-edge position.
        // Inner span uses translateX(-50%) to center + translateY(-100%) to go above.
        // 4px gap from span bottom to thumb top (thumb top = thumbRadius above center = 7px above track center).
        return (
          <div
            key={`tip-${i}`}
            aria-hidden
            className="pointer-events-none absolute z-50"
            style={{
              left: `calc(${pct}% + ${offset.toFixed(1)}px)`,
              top: 0,
              bottom: 0,
              width: 0,
              overflow: "visible",
            }}
          >
            <span
              className="relative block whitespace-nowrap rounded-lg bg-popover px-xs py-2xs typo-paragraph-xs text-popover-foreground"
              style={{
                position: "absolute",
                bottom: "calc(100% + 11px)",
                left: 0,
                transform: "translateX(-50%)",
                filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.25))",
              }}
            >
              {val}
              <svg width="12" height="6" viewBox="0 0 12 6" className="fill-popover absolute"
                style={{ top: "100%", left: "50%", transform: "translateX(-50%)" }}>
                <path d="M0 0 L6 6 L12 0 Z" />
              </svg>
            </span>
          </div>
        )
      })}

      {Array.from({ length: thumbValues.length }, (_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          data-slot="slider-thumb"
          className={thumbClass}
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
