import * as React from "react"
import * as RechartsPrimitive from "recharts"

import { cn } from "@/lib/utils"

/**
 * SprouX Chart — follows ShadCN Chart source per Figma "Custom Chart" (3316:540) spec:
 *   "Follow ShadCN Chart Source. Copy and paste into your apps."
 *
 * Two layers:
 *   1. Primitives (shadcn pattern) — `ChartContainer` + `ChartConfig` + `ChartTooltip` / `ChartTooltipContent` / `ChartLegend` / `ChartLegendContent` / `ChartStyle`.
 *      Compose Recharts primitives directly inside ChartContainer.
 *
 *   2. Pre-composed wrappers — `AreaChart`, `LineChart`, `VerticalBarChart`, `HorizontalBarChart`, `PieChart`, `DonutChart`, `RadarChart`.
 *      Internally use the primitives with Figma-accurate styling: blue palette (--chart-1 #1f77b4), gradient
 *      area fill (color/0.7 → transparent), square tooltip indicator, no x-axis line, hidden y-axis, subtle
 *      horizontal grid (#F3F3F2), full-column bar cursor, 2px stroke, active dot r=5.
 *
 * Colors bound to Foundation tokens `--chart-1..5` (Figma uses matplotlib defaults — see
 * index.css). Override per chart via `colors` prop or per dataKey via `ChartConfig`.
 */

// ─── ChartConfig + Context (shadcn primitives) ─────────────────────────────

const THEMES = { light: "", dark: ".dark" } as const

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode
    icon?: React.ComponentType
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  )
>

type ChartContextProps = { config: ChartConfig }
const ChartContext = React.createContext<ChartContextProps | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)
  if (!context) throw new Error("useChart must be used within a <ChartContainer />")
  return context
}

// ─── ChartContainer ────────────────────────────────────────────────────────

function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: React.ComponentProps<"div"> & {
  config: ChartConfig
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"]
}) {
  const uniqueId = React.useId()
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, "")}`

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        // Recharts default-color overrides (shadcn pattern) — neutralize ccc/fff/etc.
        className={cn(
          "flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden",
          className,
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer>{children}</RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
}

// ─── ChartStyle — injects CSS vars `--color-<key>` from config ─────────────

const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const colorConfig = Object.entries(config).filter(([, c]) => c.theme ?? c.color)
  if (!colorConfig.length) return null
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: Object.entries(THEMES)
          .map(
            ([theme, prefix]) => `
${prefix} [data-chart=${id}] {
${colorConfig
  .map(([key, itemConfig]) => {
    const color = itemConfig.theme?.[theme as keyof typeof itemConfig.theme] ?? itemConfig.color
    return color ? `  --color-${key}: ${color};` : null
  })
  .filter(Boolean)
  .join("\n")}
}
`,
          )
          .join("\n"),
      }}
    />
  )
}

// ─── ChartTooltip + ChartTooltipContent (shadcn) ───────────────────────────
// Figma indicator default = "dot" (square 12×12 rounded-xs per Figma square style).
// shadcn pattern uses [data-color] inline style for indicator bg/border.

const ChartTooltip = RechartsPrimitive.Tooltip

type ChartTooltipPayloadItem = {
  value?: number | string
  name?: number | string
  dataKey?: number | string
  payload?: Record<string, unknown> & { fill?: string }
  color?: string
  type?: string
}

function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
}: {
  active?: boolean
  payload?: ChartTooltipPayloadItem[]
  className?: string
  indicator?: "line" | "dot" | "dashed"
  hideLabel?: boolean
  hideIndicator?: boolean
  label?: React.ReactNode
  labelFormatter?: (value: React.ReactNode, payload: ChartTooltipPayloadItem[]) => React.ReactNode
  labelClassName?: string
  formatter?: (value: number | string, name: number | string | undefined, item: ChartTooltipPayloadItem, index: number, payload: unknown) => React.ReactNode
  color?: string
  nameKey?: string
  labelKey?: string
}) {
  const { config } = useChart()

  const tooltipLabel = React.useMemo(() => {
    if (hideLabel || !payload?.length) return null
    const [item] = payload
    const key = `${labelKey ?? item?.dataKey ?? item?.name ?? "value"}`
    const itemConfig = getPayloadConfigFromPayload(config, item, key)
    const value =
      !labelKey && typeof label === "string" ? (config[label]?.label ?? label) : itemConfig?.label

    if (labelFormatter) {
      return <div className={cn("typo-paragraph-xs-semibold text-foreground", labelClassName)}>{labelFormatter(value, payload)}</div>
    }
    if (!value) return null
    return <div className={cn("typo-paragraph-xs-semibold text-foreground", labelClassName)}>{value}</div>
  }, [label, labelFormatter, payload, hideLabel, labelClassName, config, labelKey])

  if (!active || !payload?.length) return null

  const nestLabel = payload.length === 1 && indicator !== "dot"

  return (
    <div
      className={cn(
        // Figma ChartTooltip1: 128×76, padding 8/12/8/12, gap-xs (8), rounded-md (8px), white bg + border-border, NO shadow
        "grid min-w-[128px] items-start gap-xs rounded-md border border-border bg-card text-card-foreground px-sm py-xs typo-paragraph-xs",
        className,
      )}
    >
      {!nestLabel ? tooltipLabel : null}
      <div className="grid gap-3xs">
        {payload
          .filter(item => item.type !== "none")
          .map((item, index) => {
            const key = `${nameKey ?? item.name ?? item.dataKey ?? "value"}`
            const itemConfig = getPayloadConfigFromPayload(config, item, key)
            const indicatorColor = color ?? item.payload?.fill ?? item.color ?? itemConfig?.color

            return (
              <div
                key={index}
                className={cn(
                  "flex w-full flex-wrap items-stretch gap-xs [&>svg]:h-md [&>svg]:w-md [&>svg]:text-muted-foreground",
                  indicator === "dot" && "items-center",
                )}
              >
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && (
                        <div
                          // Figma ChartTooltip1: SQUARE indicator 8×8 (size-xs) rounded-xs radius 2
                          className={cn(
                            "shrink-0 rounded-xs",
                            {
                              "size-xs": indicator === "dot",
                              "w-3xs": indicator === "line",
                              "w-0 border-[1.5px] border-dashed bg-transparent": indicator === "dashed",
                              "my-0.5": nestLabel && indicator === "dashed",
                            },
                          )}
                          style={
                            indicator === "dashed"
                              ? { borderColor: indicatorColor }
                              : { backgroundColor: indicatorColor, borderColor: indicatorColor }
                          }
                        />
                      )
                    )}
                    <div className={cn("flex flex-1 justify-between leading-none gap-md", nestLabel ? "items-end" : "items-center")}>
                      <div className="grid gap-3xs">
                        {nestLabel ? tooltipLabel : null}
                        <span className="text-muted-foreground">{itemConfig?.label ?? item.name}</span>
                      </div>
                      {item.value != null && (
                        <span className="typo-paragraph-sm-semibold text-foreground tabular-nums">
                          {typeof item.value === "number" ? item.value.toLocaleString() : String(item.value)}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}

// ─── ChartLegend + ChartLegendContent (shadcn) ─────────────────────────────

const ChartLegend = RechartsPrimitive.Legend

type ChartLegendPayloadItem = {
  value?: string
  type?: string
  color?: string
  dataKey?: number | string
  payload?: Record<string, unknown>
}

function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = "bottom",
  nameKey,
}: {
  className?: string
  hideIcon?: boolean
  payload?: ChartLegendPayloadItem[]
  verticalAlign?: "top" | "bottom" | "middle"
  nameKey?: string
}) {
  const { config } = useChart()
  if (!payload?.length) return null
  // Legend: row of items, indicator 8×8 rounded-xs (matches tooltip), label typo-paragraph-xs
  return (
    <div className={cn("flex items-center justify-center gap-md", verticalAlign === "top" ? "pb-sm" : "pt-sm", className)}>
      {payload
        .filter(item => item.type !== "none")
        .map((item, index) => {
          const key = `${nameKey ?? item.dataKey ?? "value"}`
          const itemConfig = getPayloadConfigFromPayload(config, item, key)
          return (
            <div key={index} className="flex items-center gap-2xs typo-paragraph-xs text-foreground">
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <div className="size-xs shrink-0 rounded-xs" style={{ backgroundColor: item.color }} aria-hidden="true" />
              )}
              {itemConfig?.label ?? key}
            </div>
          )
        })}
    </div>
  )
}

// ─── Helper: lookup payload config ─────────────────────────────────────────

function getPayloadConfigFromPayload(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== "object" || payload === null) return undefined
  const inner =
    "payload" in payload && typeof (payload as { payload?: unknown }).payload === "object" && (payload as { payload?: unknown }).payload !== null
      ? ((payload as { payload?: Record<string, unknown> }).payload as Record<string, unknown>)
      : undefined
  let configLabelKey: string = key
  if (key in (payload as Record<string, unknown>) && typeof (payload as Record<string, unknown>)[key] === "string") {
    configLabelKey = (payload as Record<string, unknown>)[key] as string
  } else if (inner && key in inner && typeof inner[key] === "string") {
    configLabelKey = inner[key] as string
  }
  return configLabelKey in config ? config[configLabelKey] : config[key]
}

// ═════════════════════════════════════════════════════════════════════════
// Pre-composed wrappers — Figma-accurate styled charts using primitives above
// ═════════════════════════════════════════════════════════════════════════

const DEFAULT_CHART_COLORS = [
  "var(--chart-1)", // #1f77b4 primary blue
  "var(--chart-2)", // #aaccff light blue
  "var(--chart-3)", // #2ca02c green
  "var(--chart-4)", // #d62728 red
  "var(--chart-5)", // #9467bd purple
]

// Build ChartConfig from categories[] + colors[]
function buildConfig(categories: string[], colors: string[]): ChartConfig {
  return categories.reduce<ChartConfig>((acc, cat, i) => {
    acc[cat] = { label: cat.charAt(0).toUpperCase() + cat.slice(1), color: colors[i % colors.length] }
    return acc
  }, {})
}

// Foundation tokens (Figma 1:1):
//   grid line   = #F3F3F2 = --muted (raw-slate-100)
//   blank hover = #F7F7F6 = --card-subtle (raw-slate-50)
//   crosshair   = black @ 5% opacity (no token equivalent)
//   tick color  = --color-muted-foreground (raw-slate-700, rgb 111,111,106)
const GRID_STROKE = "var(--color-muted)"
const BAR_CURSOR_FILL = "var(--color-card-subtle)"
const axisTickStyle = { fill: "var(--color-muted-foreground)", fontSize: 12, fontFamily: "var(--font-body)", fontWeight: 400 }
const CROSSHAIR_CURSOR = { stroke: "rgba(0,0,0,0.05)", strokeWidth: 1 }

type CartesianChartProps = {
  data: Record<string, unknown>[]
  categories: string[]
  index: string
  colors?: string[]
  config?: ChartConfig
  height?: number
  showGrid?: boolean
  showTooltip?: boolean
  showLegend?: boolean
  yAxisFormatter?: (value: number) => string
  tooltipFormatter?: (value: number | string, name?: string) => React.ReactNode
  /**
   * Bar-specific layout for multi-series.
   * `"overlay"` (default, Figma): bars share baseline; larger series sits behind smaller.
   *   Use when one metric is always ≥ another (e.g. Revenue ≥ Orders).
   * `"stack"` (shadcn): segments stack on top of each other forming a single pill.
   * Single series ignores this prop.
   */
  barMode?: "overlay" | "stack"
  /** Area-specific: stack series (shadcn pattern). Default `false`. */
  stacked?: boolean
  className?: string
}

// ─── AreaChart — Figma `type="linear"` (sharp angles) + gradient defs per category ──
// Logic: shadcn https://ui.shadcn.com/r/styles/new-york-v4/chart-area-gradient.json
// Styling: Figma 3325:2362 — chart nhọn (pointy/linear), gradient fill, crosshair cursor

function AreaChart({
  data, categories, index,
  colors = DEFAULT_CHART_COLORS,
  config,
  height = 280,
  showGrid = true,
  showTooltip = true,
  showLegend = false,
  stacked = false,
  className,
}: CartesianChartProps) {
  const resolvedConfig = config ?? buildConfig(categories, colors)
  const gradId = React.useId().replace(/:/g, "-")
  return (
    <ChartContainer config={resolvedConfig} className={cn("aspect-auto", className)} style={{ height }}>
      <RechartsPrimitive.AreaChart accessibilityLayer data={data} margin={{ left: 12, right: 12 }}>
        {/* Override Recharts auto-drop so first+last ticks always show, even with many entries. */}
        <defs>
          {categories.map((cat, i) => (
            <linearGradient key={cat} id={`area-${gradId}-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={`var(--color-${cat})`} stopOpacity={0.7} />
              <stop offset="95%" stopColor={`var(--color-${cat})`} stopOpacity={0.05} />
            </linearGradient>
          ))}
        </defs>
        {showGrid && <RechartsPrimitive.CartesianGrid stroke={GRID_STROKE} vertical={false} />}
        <RechartsPrimitive.XAxis dataKey={index} tickLine={false} axisLine={false} tickMargin={8} tick={axisTickStyle} interval={0} minTickGap={0} />
        <RechartsPrimitive.YAxis hide />
        {showTooltip && <ChartTooltip cursor={CROSSHAIR_CURSOR} content={<ChartTooltipContent indicator="dot" />} />}
        {showLegend && <ChartLegend content={<ChartLegendContent />} />}
        {categories.map((cat, i) => (
          <RechartsPrimitive.Area
            key={cat}
            type="linear"
            dataKey={cat}
            stackId={stacked ? "a" : undefined}
            stroke={`var(--color-${cat})`}
            strokeWidth={2}
            fill={`url(#area-${gradId}-${i})`}
            fillOpacity={1}
            activeDot={{ r: 4, fill: `var(--color-${cat})`, stroke: `var(--color-${cat})`, strokeWidth: 0 }}
          />
        ))}
      </RechartsPrimitive.AreaChart>
    </ChartContainer>
  )
}

// ─── LineChart — Figma `type="linear"` (sharp angles, no curve) + strokeWidth 2 ───
// Logic: shadcn https://ui.shadcn.com/r/styles/new-york-v4/chart-line-multiple.json
// Styling: Figma 3341:866 — chart nhọn (pointy/linear), white card tooltip, active dot 8×8

function LineChart({
  data, categories, index,
  colors = DEFAULT_CHART_COLORS,
  config,
  height = 280,
  showGrid = true,
  showTooltip = true,
  showLegend = false,
  className,
}: CartesianChartProps) {
  const resolvedConfig = config ?? buildConfig(categories, colors)
  return (
    <ChartContainer config={resolvedConfig} className={cn("aspect-auto", className)} style={{ height }}>
      <RechartsPrimitive.LineChart accessibilityLayer data={data} margin={{ left: 12, right: 12 }}>
        {showGrid && <RechartsPrimitive.CartesianGrid stroke={GRID_STROKE} vertical={false} />}
        <RechartsPrimitive.XAxis dataKey={index} tickLine={false} axisLine={false} tickMargin={8} tick={axisTickStyle} interval={0} minTickGap={0} />
        <RechartsPrimitive.YAxis hide />
        {showTooltip && <ChartTooltip cursor={CROSSHAIR_CURSOR} content={<ChartTooltipContent indicator="dot" />} />}
        {showLegend && <ChartLegend content={<ChartLegendContent />} />}
        {categories.map(cat => (
          <RechartsPrimitive.Line
            key={cat}
            type="linear"
            dataKey={cat}
            stroke={`var(--color-${cat})`}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: `var(--color-${cat})`, stroke: `var(--color-${cat})`, strokeWidth: 0 }}
          />
        ))}
      </RechartsPrimitive.LineChart>
    </ChartContainer>
  )
}

// ─── VerticalBarChart — shadcn stacked-pill radius + Figma column cursor ───
// Logic: https://ui.shadcn.com/r/styles/new-york-v4/chart-bar-stacked.json
//   Stacked → bottom segment `[0,0,4,4]`, top segment `[4,4,0,0]` (single pill).
// Styling: Figma 3316:1105 (full-column highlight bg, white card tooltip).

function VerticalBarChart({
  data, categories, index,
  colors = DEFAULT_CHART_COLORS,
  config,
  height = 280,
  showGrid = true,
  showTooltip = true,
  showLegend = false,
  barMode = "overlay",
  className,
}: CartesianChartProps) {
  const resolvedConfig = config ?? buildConfig(categories, colors)
  const isMulti = categories.length > 1
  const overlay = isMulti && barMode === "overlay"
  const stack = isMulti && barMode === "stack"
  // Overlay: draw larger-index categories FIRST (behind), smaller-index LAST (in front).
  // Each overlay bar gets its own xAxisId so Recharts treats it as a single-series chart
  // → bar takes FULL category width and centers on x. Result: all bars same width, same x.
  const renderOrder = overlay ? [...categories].reverse() : categories
  const lastIndex = categories.length - 1
  return (
    <ChartContainer config={resolvedConfig} className={cn("aspect-auto", className)} style={{ height }}>
      <RechartsPrimitive.BarChart accessibilityLayer data={data} margin={{ left: 12, right: 12 }}>
        {showGrid && <RechartsPrimitive.CartesianGrid stroke={GRID_STROKE} vertical={false} />}
        {/* Primary x-axis: visible labels (preserveStartEnd ensures first+last tick always show) */}
        <RechartsPrimitive.XAxis dataKey={index} tickLine={false} axisLine={false} tickMargin={8} tick={axisTickStyle} interval={0} minTickGap={0} />
        {/* Overlay: one hidden axis per back-layer bar (all-but-last in render order). */}
        {overlay && renderOrder.slice(0, -1).map((_, i) => (
          <RechartsPrimitive.XAxis key={`overlay-axis-${i}`} xAxisId={`overlay-${i}`} dataKey={index} type="category" hide />
        ))}
        <RechartsPrimitive.YAxis hide />
        {showTooltip && (
          <ChartTooltip
            cursor={{ fill: BAR_CURSOR_FILL, opacity: 1 }}
            content={<ChartTooltipContent indicator="dot" />}
          />
        )}
        {showLegend && <ChartLegend content={<ChartLegendContent />} />}
        {renderOrder.map((cat, renderIdx) => {
          const originalIndex = categories.indexOf(cat)
          const isFrontMost = renderIdx === renderOrder.length - 1
          // Overlay back-layer bars → hidden axis. Front-most bar → default axis (drives tooltip cursor).
          const xAxisId = overlay && !isFrontMost ? `overlay-${renderIdx}` : undefined
          // Overlay: each bar is independent → full pill (all 4 corners).
          // Stack: shadcn pill — bottom segment rounds bottom, top segment rounds top.
          let radius: [number, number, number, number]
          if (!stack) radius = [4, 4, 4, 4]
          else if (originalIndex === 0) radius = [0, 0, 4, 4]
          else if (originalIndex === lastIndex) radius = [4, 4, 0, 0]
          else radius = [0, 0, 0, 0]
          return (
            <RechartsPrimitive.Bar
              key={cat}
              dataKey={cat}
              xAxisId={xAxisId}
              fill={`var(--color-${cat})`}
              stackId={stack ? "a" : undefined}
              radius={radius}
              maxBarSize={48}
            />
          )
        })}
      </RechartsPrimitive.BarChart>
    </ChartContainer>
  )
}

// ─── HorizontalBarChart — shadcn pattern + multi-metric overlay support ────
// Logic: https://ui.shadcn.com/r/styles/new-york-v4/chart-bar-horizontal.json
//   `layout="vertical"`, X-axis numeric (hide), Y-axis category, `cursor={false}` tooltip.
//   shadcn single-series uses `radius={5}`. Our wrapper supports multi-series overlay too.

function HorizontalBarChart({
  data, categories, index,
  colors = DEFAULT_CHART_COLORS,
  config,
  height = 280,
  showGrid = false,
  showTooltip = true,
  showLegend = false,
  yAxisFormatter,
  barMode = "overlay",
  className,
}: CartesianChartProps) {
  const resolvedConfig = config ?? buildConfig(categories, colors)
  const isMulti = categories.length > 1
  const overlay = isMulti && barMode === "overlay"
  const stack = isMulti && barMode === "stack"
  // Front-most bar (last in render order) drives the value axis range.
  // Use the LARGEST category for that — i.e. categories[last] (data convention: index 1 ≥ index 0).
  const renderOrder = overlay ? [...categories].reverse() : categories
  const lastIndex = categories.length - 1
  return (
    <ChartContainer config={resolvedConfig} className={cn("aspect-auto", className)} style={{ height }}>
      <RechartsPrimitive.BarChart
        accessibilityLayer
        data={data}
        layout="vertical"
        // shadcn uses left:-20 which works for 3-char labels (Jan/Feb).
        // Our labels (Dec 1..Dec 14) need positive margin or labels clip.
        margin={{ left: 12, right: 16 }}
      >
        {showGrid && <RechartsPrimitive.CartesianGrid stroke={GRID_STROKE} horizontal={false} />}
        {/* Primary value (X) axis — hidden. dataKey ties X domain to front-most bar's data. */}
        <RechartsPrimitive.XAxis
          type="number"
          dataKey={overlay ? renderOrder[renderOrder.length - 1] : categories[lastIndex]}
          hide
          tickFormatter={yAxisFormatter}
        />
        {/* Primary category (Y) axis — visible row labels. Width sized for "Dec 14"-class labels. */}
        <RechartsPrimitive.YAxis
          type="category"
          dataKey={index}
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          tick={axisTickStyle}
          width={56}
        />
        {/* Overlay: one hidden Y-axis per back-layer bar so each gets full row width. */}
        {overlay && renderOrder.slice(0, -1).map((_, i) => (
          <RechartsPrimitive.YAxis key={`overlay-axis-${i}`} yAxisId={`overlay-${i}`} type="category" dataKey={index} hide />
        ))}
        {showTooltip && (
          <ChartTooltip
            cursor={overlay ? { fill: BAR_CURSOR_FILL, opacity: 1 } : false}
            content={<ChartTooltipContent indicator="dot" hideLabel={!isMulti} />}
          />
        )}
        {showLegend && <ChartLegend content={<ChartLegendContent />} />}
        {renderOrder.map((cat, renderIdx) => {
          const originalIndex = categories.indexOf(cat)
          const isFrontMost = renderIdx === renderOrder.length - 1
          const yAxisId = overlay && !isFrontMost ? `overlay-${renderIdx}` : undefined
          // Single-series: shadcn `radius={5}` simple number → all 4 corners.
          // Stack: shadcn pill — left segment rounds left, right segment rounds right.
          let radius: number | [number, number, number, number]
          if (!stack) radius = isMulti ? [4, 4, 4, 4] : 5
          else if (originalIndex === 0) radius = [4, 0, 0, 4]
          else if (originalIndex === lastIndex) radius = [0, 4, 4, 0]
          else radius = [0, 0, 0, 0]
          return (
            <RechartsPrimitive.Bar
              key={cat}
              dataKey={cat}
              yAxisId={yAxisId}
              fill={`var(--color-${cat})`}
              stackId={stack ? "a" : undefined}
              radius={radius}
              maxBarSize={32}
            />
          )
        })}
      </RechartsPrimitive.BarChart>
    </ChartContainer>
  )
}

// ─── PieChart / DonutChart ─────────────────────────────────────────────────

// ─── PieChart / DonutChart — shadcn `nameKey`/`dataKey` + per-item `fill` ──
// Logic: https://ui.shadcn.com/r/styles/new-york-v4/chart-pie-donut.json
//   PieChart `innerRadius={0}` (solid), DonutChart `innerRadius={60}` (numeric px).
// Styling: Figma 3350:472 (white card tooltip, square 8×8 indicators).

type PieChartProps = {
  data: Array<{ name: string; value: number; color?: string }>
  colors?: string[]
  config?: ChartConfig
  height?: number
  showTooltip?: boolean
  showLegend?: boolean
  /** Pixels (shadcn convention). 0 = full pie, 60 = donut. */
  innerRadius?: number
  /** Percent string ("80%") OR pixels. Default `"80%"`. */
  outerRadius?: number | string
  centerLabel?: React.ReactNode
  className?: string
}

function PieChart({
  data,
  colors = DEFAULT_CHART_COLORS,
  config,
  height = 280,
  showTooltip = true,
  showLegend = false,
  innerRadius = 0,
  outerRadius = "80%",
  centerLabel,
  className,
}: PieChartProps) {
  const resolvedConfig =
    config ?? data.reduce<ChartConfig>((acc, d, i) => { acc[d.name] = { label: d.name, color: d.color ?? colors[i % colors.length] }; return acc }, {})
  // shadcn data shape: each item carries its own `fill` resolved via config color
  const pieData = data.map((d, i) => ({ ...d, fill: d.color ?? colors[i % colors.length] }))
  return (
    <ChartContainer config={resolvedConfig} className={cn("aspect-square relative mx-auto", className)} style={{ height }}>
      <RechartsPrimitive.PieChart>
        {showTooltip && <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel indicator="dot" />} />}
        {showLegend && <ChartLegend content={<ChartLegendContent />} />}
        <RechartsPrimitive.Pie
          data={pieData}
          dataKey="value"
          nameKey="name"
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          // Figma: no white border separator — slices butt up against each other
          stroke="none"
        />
      </RechartsPrimitive.PieChart>
      {centerLabel && innerRadius > 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">{centerLabel}</div>
      )}
    </ChartContainer>
  )
}

function DonutChart({ innerRadius = 60, ...rest }: PieChartProps) {
  return <PieChart innerRadius={innerRadius} {...rest} />
}

// ─── RadarChart ────────────────────────────────────────────────────────────

type RadarChartProps = {
  data: Record<string, unknown>[]
  categories: string[]
  index: string
  colors?: string[]
  config?: ChartConfig
  height?: number
  showTooltip?: boolean
  showLegend?: boolean
  showAxisLabels?: boolean
  className?: string
}

function RadarChart({
  data, categories, index,
  colors = ["#fdd09c", ...DEFAULT_CHART_COLORS.slice(1)],
  config,
  height = 320,
  showTooltip = true,
  showLegend = false,
  showAxisLabels = true,
  className,
}: RadarChartProps) {
  const resolvedConfig = config ?? buildConfig(categories, colors)
  return (
    <ChartContainer config={resolvedConfig} className={cn("aspect-auto", className)} style={{ height }}>
      <RechartsPrimitive.RadarChart accessibilityLayer data={data} margin={{ top: 10, right: 30, left: 30, bottom: 10 }}>
        <RechartsPrimitive.PolarGrid stroke={GRID_STROKE} />
        {showAxisLabels && <RechartsPrimitive.PolarAngleAxis dataKey={index} tick={axisTickStyle} />}
        <RechartsPrimitive.PolarRadiusAxis tick={false} axisLine={false} />
        {showTooltip && <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />}
        {showLegend && <ChartLegend content={<ChartLegendContent />} />}
        {categories.map(cat => (
          <RechartsPrimitive.Radar
            key={cat}
            name={cat}
            dataKey={cat}
            stroke={`var(--color-${cat})`}
            fill={`var(--color-${cat})`}
            fillOpacity={0.7}
            strokeWidth={2}
          />
        ))}
      </RechartsPrimitive.RadarChart>
    </ChartContainer>
  )
}

// ─── Exports ────────────────────────────────────────────────────────────────

export {
  // Primitives (shadcn pattern)
  ChartContainer,
  ChartStyle,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  useChart,
  // Pre-composed wrappers (Figma-styled)
  AreaChart,
  LineChart,
  VerticalBarChart,
  HorizontalBarChart,
  PieChart,
  DonutChart,
  RadarChart,
  DEFAULT_CHART_COLORS,
  type CartesianChartProps,
  type PieChartProps,
  type RadarChartProps,
}
