import * as React from "react"
import { OTPInput, OTPInputContext } from "input-otp"
import { Minus } from "lucide-react"

import { cn } from "@/lib/utils"
import { HelpText } from "@/components/ui/help-text"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

/**
 * SprouX Input OTP
 *
 * Two layers — both Figma names are `InputOTP` (different pages):
 *   - PRIMITIVE cells (140:11468): `InputOTPRoot` + `InputOTPGroup` + `InputOTPSlot` + `InputOTPSeparator`
 *     Properties (Figma):
 *       Size:      Large (40) | Default (36) | Small (32) | Mini (24)
 *       Position:  Left | Middle | Right
 *       State:     Empty | Placeholder | Value | Focus | Error | Error Focus | Disabled
 *
 *   - COMPOSITE form (4426:6510): `InputOTP` — full state-aware OTP widget
 *     componentPropertyDefinitions (sync 1:1):
 *       states   VARIANT  initial / filled / invalid-code / expired-code / attempt-limit-exceeded (5)
 *       variant  VARIANT  email / app (2)  → 10 total variants
 *
 * Composition: the `InputOTP` composite uses the primitives internally, but consumers
 * can compose primitives directly for custom layouts (different slot counts, separators, etc.).
 */

// ─── Primitives ────────────────────────────────────────────────────────────

type OtpSize = "lg" | "default" | "sm" | "xs"

const OTPSizeContext = React.createContext<OtpSize>("default")

/** Slot dimension per size */
const slotSizeClass = {
  lg: "size-size-lg",       // 40px
  default: "size-size-md",  // 36px
  sm: "size-size-sm",       // 32px
  xs: "size-size-xxs",      // 24px (Figma size/xxs)
} as const

/** Border radius per size — Left position */
const radiusLeftClass = {
  lg: "first:rounded-l-lg",   // 8px
  default: "first:rounded-l-lg",
  sm: "first:rounded-l-md",   // 6px
  xs: "first:rounded-l-sm",   // 4px
} as const

/** Border radius per size — Right position */
const radiusRightClass = {
  lg: "last:rounded-r-lg",
  default: "last:rounded-r-lg",
  sm: "last:rounded-r-md",
  xs: "last:rounded-r-sm",
} as const

/** Text style per size */
const textClass = {
  lg: "typo-paragraph-sm",     // 14px
  default: "typo-paragraph-sm",
  sm: "typo-paragraph-sm",
  xs: "typo-paragraph-xs",   // 12px
} as const

/** Caret height per size */
const caretClass = {
  lg: "h-md",      // 16px
  default: "h-md",
  sm: "h-sm",      // 12px
  xs: "h-xs",      // 8px
} as const

/**
 * InputOTPRoot — wraps the underlying `OTPInput` from `input-otp` lib.
 * (Renamed from `InputOTP` to free that name for the composite — see InputOTP below.)
 */
function InputOTPRoot({
  className,
  containerClassName,
  inputSize = "default",
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
  inputSize?: OtpSize
}) {
  return (
    <OTPSizeContext.Provider value={inputSize}>
      <OTPInput
        data-slot="input-otp"
        containerClassName={cn(
          "flex items-center gap-xs has-disabled:opacity-50",
          containerClassName
        )}
        className={cn("disabled:cursor-not-allowed", className)}
        {...props}
      />
    </OTPSizeContext.Provider>
  )
}

function InputOTPGroup({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn("flex items-center", className)}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & { index: number }) {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext.slots[index]
  const size = React.useContext(OTPSizeContext)

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        /* Base */
        "relative flex items-center justify-center border-y border-r border-border bg-input text-foreground transition-all first:border-l",
        /* Size */
        slotSizeClass[size],
        textClass[size],
        /* Radius — Left & Right positions */
        radiusLeftClass[size],
        radiusRightClass[size],
        /* Focus: border-strong + ring */
        isActive && "z-10 border-border-strong ring-[3px] ring-ring",
        /* Error: via aria-invalid on parent OTPInput */
        "aria-invalid:border-destructive-border",
        /* Error + Focus */
        isActive && "aria-invalid:ring-ring-error",
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className={cn("w-px animate-caret-blink bg-foreground duration-1000", caretClass[size])} />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div data-slot="input-otp-separator" role="separator" {...props}>
      <Minus aria-hidden="true" />
    </div>
  )
}

// ─── Composite — Figma 4426:6510 (10 variants) ─────────────────────────────

/**
 * InputOTP composite — Figma 4426:6510 full state-aware widget.
 *
 * Layout (Figma 1:1):
 *   - Container max-w-432, padding 16, gap-xs (8px), VERTICAL
 *   - Top Frame (211 wide centered): 6-slot OTP input (Default size 36×36, slots overlap 1px) +
 *     optional HelpText error message below (gap-3xs = 4px)
 *   - state=attempt-limit-exceeded: Alert (variant=warning) replaces the simple HelpText
 *   - variant=email: bottom nav-text "Didn't get the code? Resend (60s)"
 *     - timer "Resend (60s)" only when state ∈ initial/filled
 *     - plain "Resend" link when state ∈ invalid-code/expired-code
 *     - hidden when state=attempt-limit-exceeded
 *   - variant=app: no nav-text (user opens auth app)
 *
 * Default error messages per state (Figma raw text):
 *   invalid-code            → "Incorrect code. Try again."
 *   expired-code            → "Code expired"
 *   attempt-limit-exceeded  → "Too many attempts. Try again in 1 hour."
 */

export type InputOTPState = "initial" | "filled" | "invalid-code" | "expired-code" | "attempt-limit-exceeded"
export type InputOTPVariant = "email" | "app"

const DEFAULT_ERROR_MESSAGES: Record<Exclude<InputOTPState, "initial" | "filled">, string> = {
  "invalid-code": "Incorrect code. Try again.",
  "expired-code": "Code expired",
  "attempt-limit-exceeded": "Too many attempts. Try again in 1 hour.",
}

type InputOTPProps = Omit<React.ComponentProps<"div">, "children" | "onChange"> & {
  /** Figma `states` axis. Drives error / resend / alert composition. */
  state?: InputOTPState
  /** Figma `variant` axis. email shows resend nav-text; app does not. */
  variant?: InputOTPVariant
  /** OTP value (controlled). */
  value?: string
  /** OTP change handler. */
  onChange?: (value: string) => void
  /** Fires when all `length` slots are filled. */
  onComplete?: (value: string) => void
  /** Number of slots. Default 6 (Figma). */
  length?: number
  /** Override the default error message for the current state. */
  errorMessage?: string
  /** Resend click handler (email variant only). */
  onResend?: () => void
  /** Resend countdown in seconds (default 60). Only counts down when state ∈ initial/filled. */
  resendCooldown?: number
  /**
   * Action buttons rendered inside the Alert on `attempt-limit-exceeded`.
   * Default: a single "Try again later" outline button. Pass own buttons for richer flows.
   */
  attemptLimitActions?: React.ReactNode
  className?: string
}

function InputOTP({
  state = "initial",
  variant = "email",
  value,
  onChange,
  onComplete,
  length = 6,
  errorMessage,
  onResend,
  resendCooldown = 60,
  attemptLimitActions,
  className,
  ...props
}: InputOTPProps) {
  const isError = state === "invalid-code" || state === "expired-code"
  const isAttemptLimit = state === "attempt-limit-exceeded"
  const showResend = variant === "email" && !isAttemptLimit
  const [secondsLeft, setSecondsLeft] = React.useState(resendCooldown)

  React.useEffect(() => {
    if (!showResend) return
    if (state !== "initial" && state !== "filled") {
      setSecondsLeft(0)
      return
    }
    setSecondsLeft(resendCooldown)
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [state, variant, resendCooldown, showResend])

  const resolvedErrorMessage =
    errorMessage ?? (state in DEFAULT_ERROR_MESSAGES ? DEFAULT_ERROR_MESSAGES[state as keyof typeof DEFAULT_ERROR_MESSAGES] : "")

  const handleResend = () => {
    if (secondsLeft > 0 && (state === "initial" || state === "filled")) return
    setSecondsLeft(resendCooldown)
    onResend?.()
  }

  return (
    <div
      data-slot="input-otp-composite"
      data-state={state}
      data-variant={variant}
      className={cn("flex flex-col items-center gap-xs w-full max-w-[432px] p-md", className)}
      {...props}
    >
      <div className="flex flex-col items-center gap-3xs">
        <InputOTPRoot
          maxLength={length}
          value={value}
          onChange={(v) => onChange?.(v)}
          onComplete={(v) => onComplete?.(v)}
          aria-invalid={isError || isAttemptLimit || undefined}
          inputSize="default"
        >
          <InputOTPGroup className="-space-x-px">
            {Array.from({ length }, (_, i) => (
              <InputOTPSlot key={i} index={i} className="rounded-none first:rounded-l-lg last:rounded-r-lg" />
            ))}
          </InputOTPGroup>
        </InputOTPRoot>

        {isError && resolvedErrorMessage && (
          <HelpText variant="error" showIcon className="mb-0">
            {resolvedErrorMessage}
          </HelpText>
        )}
      </div>

      {isAttemptLimit && (
        <Alert variant="warning" className="w-full">
          <AlertDescription>{resolvedErrorMessage}</AlertDescription>
          <div data-slot="input-otp-attempt-actions" className="flex items-center gap-xs mt-xs">
            {attemptLimitActions ?? (
              <Button variant="outline" size="sm">Try again later</Button>
            )}
          </div>
        </Alert>
      )}

      {showResend && (
        <p className="typo-paragraph-sm text-muted-foreground mb-0">
          Didn&apos;t get the code?{" "}
          {(state === "initial" || state === "filled") && secondsLeft > 0 ? (
            <span aria-live="polite">Resend ({secondsLeft}s)</span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="typo-paragraph-sm-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring rounded-sm"
            >
              Resend
            </button>
          )}
        </p>
      )}
    </div>
  )
}

export {
  // Composite (Figma 4426:6510)
  InputOTP,
  type InputOTPProps,
  // Primitives (Figma 140:11468 cells)
  InputOTPRoot,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
}
