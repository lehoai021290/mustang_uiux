import { cn } from "@/lib/utils"

import illustNewDevice from "@/assets/illustrations/new-device.svg"
import illustPaymentSuccessful from "@/assets/illustrations/payment-successful.svg"
import illustSubmitted from "@/assets/illustrations/submitted.svg"
import illustMailSent from "@/assets/illustrations/mail-sent.svg"
import illustError from "@/assets/illustrations/error.svg"
import illustAuthen from "@/assets/illustrations/authen.svg"
import illustSuccess from "@/assets/illustrations/success.svg"
import illustEmpty from "@/assets/illustrations/empty.svg"
import illustLaunched from "@/assets/illustrations/launched.svg"
import illustSecurityOn from "@/assets/illustrations/security-on.svg"
import illustPayment from "@/assets/illustrations/payment.svg"
import illustWithdrawals from "@/assets/illustrations/withdrawals.svg"
import illustBackers from "@/assets/illustrations/backers.svg"
import illustIdea from "@/assets/illustrations/idea.svg"
import illustNotFound from "@/assets/illustrations/not-found.svg"
import illustEmail from "@/assets/illustrations/email.svg"
import illustComingSoon from "@/assets/illustrations/coming-soon.svg"
import illustNotSupportMobile from "@/assets/illustrations/not-support-mobile.svg"
import illustSecurity from "@/assets/illustrations/security.svg"
import illustTime from "@/assets/illustrations/time.svg"
import illustSurveysEmails from "@/assets/illustrations/surveys-emails.svg"

/**
 * SprouX Illustration
 *
 * Figma:
 *   - Ilustration page (2261:2800) — 21 illustrations, all 240×240 native
 *
 * Type-safe wrapper rendering Figma illustration assets by `name`. Each
 * illustration follows the circular safezone rule — the primary visual fits
 * within an inner ~70% diameter circle, ensuring consistent visual weight
 * across all empty/success/error/feature screens.
 *
 * Sizing: control via `className`. Default is `size-3xl` (40px) — pass
 * `size-[120px]`, `size-[200px]`, or a token to override for larger contexts.
 */

type IllustrationMeta = { src: string; label: string; usage: string }

const ILLUSTRATIONS = {
  "new-device": { src: illustNewDevice, label: "New Device", usage: "Onboarding, device setup" },
  "payment-successful": { src: illustPaymentSuccessful, label: "Payment Successful", usage: "Transaction confirmation" },
  "submitted": { src: illustSubmitted, label: "Submitted", usage: "Form submission success" },
  "mail-sent": { src: illustMailSent, label: "Mail Sent", usage: "Email confirmation" },
  "error": { src: illustError, label: "Error", usage: "Error states, failed operations" },
  "authen": { src: illustAuthen, label: "Authentication", usage: "Login, 2FA, identity verification" },
  "success": { src: illustSuccess, label: "Success", usage: "General success state" },
  "empty": { src: illustEmpty, label: "Empty", usage: "Empty states, no data" },
  "launched": { src: illustLaunched, label: "Launched", usage: "Product launch, go-live" },
  "security-on": { src: illustSecurityOn, label: "Security On", usage: "Security enabled, protected" },
  "payment": { src: illustPayment, label: "Payment", usage: "Payment processing, checkout" },
  "withdrawals": { src: illustWithdrawals, label: "Withdrawals", usage: "Fund withdrawal, payout" },
  "backers": { src: illustBackers, label: "Backers", usage: "Supporters, community" },
  "idea": { src: illustIdea, label: "Idea", usage: "Suggestions, brainstorming" },
  "not-found": { src: illustNotFound, label: "Not Found", usage: "404, missing page" },
  "email": { src: illustEmail, label: "Email", usage: "Email-related features" },
  "coming-soon": { src: illustComingSoon, label: "Coming Soon", usage: "Feature placeholder, upcoming" },
  "not-support-mobile": { src: illustNotSupportMobile, label: "Not Support Mobile", usage: "Desktop-only screen state" },
  "security": { src: illustSecurity, label: "Security", usage: "Security review, privacy" },
  "time": { src: illustTime, label: "Time", usage: "Pending, processing, time-related" },
  "surveys-emails": { src: illustSurveysEmails, label: "Surveys & Emails", usage: "Survey campaigns, email outreach" },
} as const satisfies Record<string, IllustrationMeta>

type IllustrationName = keyof typeof ILLUSTRATIONS

type IllustrationProps = {
  name: IllustrationName
  className?: string
  /** Override accessibility label. Defaults to the illustration's name. Pass empty string for decorative-only. */
  alt?: string
}

function Illustration({ name, className, alt }: IllustrationProps) {
  const meta = ILLUSTRATIONS[name]
  return (
    <img
      src={meta.src}
      alt={alt ?? meta.label}
      data-slot="illustration"
      data-name={name}
      className={cn("inline-block shrink-0 size-3xl", className)}
    />
  )
}

export {
  Illustration,
  ILLUSTRATIONS,
  type IllustrationName,
  type IllustrationProps,
}
