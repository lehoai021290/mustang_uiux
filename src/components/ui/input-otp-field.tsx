import * as React from "react"
import { CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from "@/components/ui/input-otp"
import { Alert, AlertDescription, AlertAction } from "@/components/ui/alert"

/**
 * SprouX InputOTPField
 *
 * Figma: [SprouX - DS] Foundation & Component (node 4426:6510)
 *
 * Higher-level composition: InputOTP slots + error help text + resend link + alert.
 *
 * States (Figma flow):
 *   initial → filled → invalid-code / expired-code / attempt-limit-exceeded
 *
 * Variants:
 *   email — shows "Didn't get the code? Resend" link
 *   app   — no resend link; uses limitMessage for attempt-limit-exceeded
 */

type OtpSize = "lg" | "md" | "sm" | "xs"

type InputOTPFieldProps = {
  /** Number of OTP digits. Default 6. */
  maxLength?: number
  inputSize?: OtpSize
  value?: string
  onChange?: (value: string) => void
  disabled?: boolean
  /** Placeholder character shown in empty slots (muted). */
  placeholder?: string
  /** Insert a separator between the two halves of the input. */
  withSeparator?: boolean

  /** Validation error message — triggers error border on slots and shows help text. */
  error?: string

  /**
   * Seconds remaining before resend is allowed.
   * - undefined → hide resend row entirely
   * - > 0       → show "Resend (Ns)" in muted/disabled state
   * - 0         → show active "Resend" link
   */
  resendCountdown?: number
  onResend?: () => void
  /** Override the prompt text. Default: "Didn't get the code?" */
  resendPrompt?: string

  /**
   * Warning message for attempt-limit-exceeded state.
   * When set, replaces the resend row with an Alert banner.
   */
  limitMessage?: string
  limitActionLabel?: string
  limitSecondaryLabel?: string
  onLimitAction?: () => void
  onLimitSecondaryAction?: () => void

  className?: string
}

function InputOTPField({
  maxLength = 6,
  inputSize = "md",
  value,
  onChange,
  disabled,
  placeholder,
  withSeparator = false,
  error,
  resendCountdown,
  onResend,
  resendPrompt = "Didn't get the code?",
  limitMessage,
  limitActionLabel,
  limitSecondaryLabel,
  onLimitAction,
  onLimitSecondaryAction,
  className,
}: InputOTPFieldProps) {
  const half = Math.floor(maxLength / 2)
  const showResend = resendCountdown !== undefined || !!onResend
  const canResend = resendCountdown === 0

  return (
    /*
     * Outer: centers the whole block horizontally (items-center).
     * Inner group: OTP + error share the same left edge (items-start = natural width).
     * Error icon aligns exactly with slot-1 left border.
     */
    <div className={cn("flex flex-col items-center gap-xs w-full", className)}>
      {/* Inner group: OTP + error — w-max = explicit content width, centered by parent */}
      <div className="flex flex-col gap-2xs w-max">
        <InputOTP
          maxLength={maxLength}
          inputSize={inputSize}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={!!error || undefined}
        >
          {withSeparator ? (
            <>
              <InputOTPGroup>
                {Array.from({ length: half }, (_, i) => (
                  <InputOTPSlot key={i} index={i} />
                ))}
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup>
                {Array.from({ length: maxLength - half }, (_, i) => (
                  <InputOTPSlot key={i + half} index={i + half} />
                ))}
              </InputOTPGroup>
            </>
          ) : (
            <InputOTPGroup>
              {Array.from({ length: maxLength }, (_, i) => (
                <InputOTPSlot key={i} index={i} />
              ))}
            </InputOTPGroup>
          )}
        </InputOTP>

        {/* Error help text — left edge = slot 1 left edge */}
        {error && (
          <div className="flex items-start gap-3xs">
            <CircleAlert className="size-md shrink-0 text-destructive-subtle-foreground mt-[1px]" />
            <span className="typo-paragraph-xs text-destructive-subtle-foreground">{error}</span>
          </div>
        )}
      </div>

      {/* Resend row — centered by parent items-center */}
      {showResend && !limitMessage && (
        <div className="flex items-center gap-xs typo-paragraph-sm">
          <span className="text-foreground-subtle">{resendPrompt}</span>
          <button
            type="button"
            onClick={canResend ? onResend : undefined}
            disabled={!canResend}
            className={cn(
              "typo-paragraph-sm-medium transition-colors focus-visible:outline-none",
              canResend
                ? "text-foreground hover:text-foreground/80 cursor-pointer"
                : "text-muted-foreground cursor-default"
            )}
          >
            {resendCountdown && resendCountdown > 0 ? `Resend (${resendCountdown}s)` : "Resend"}
          </button>
        </div>
      )}

      {/* Attempt-limit-exceeded alert — fills component width */}
      {limitMessage && (
        <Alert variant="warning" inCard className="w-full">
          <AlertDescription>{limitMessage}</AlertDescription>
          {limitActionLabel && (
            <AlertAction
              actionLabel={limitActionLabel}
              secondaryLabel={limitSecondaryLabel}
              onAction={onLimitAction}
              onSecondaryAction={onLimitSecondaryAction}
            />
          )}
        </Alert>
      )}
    </div>
  )
}

export { InputOTPField, type InputOTPFieldProps }
