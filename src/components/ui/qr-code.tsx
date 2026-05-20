import * as React from "react"
import QRCode from "qrcode"

import { cn } from "@/lib/utils"
import sproux from "@/assets/logos/sproux-mark.png"

/**
 * SprouX QR Code
 *
 * Figma:
 *   - QrCode (4448:11740) — single component, 272×272
 *
 * Layout (Figma 1:1):
 *   - Container 272×272, white background, padding 16px (= (272-240)/2)
 *   - Border: 1px solid border-border (Figma stroke INSIDE, bound to --border)
 *   - Corner radius: 8px (Figma cornerRadius=8 → --radius-lg)
 *   - QR pattern 240×240 (SVG generated from `value` via `qrcode` lib)
 *   - Center 60×60 white div overlaying QR with 40×40 SprouX logo (default)
 *   - Logo overlay area is < 30% of total → safe for QR scanner readability
 *
 * Generated client-side via the `qrcode` npm package. The QR pattern uses high
 * error-correction level (H) so the logo overlay can safely cover the center
 * without breaking the scan.
 *
 * Usage:
 *   <QrCode value="https://sproux.com" />
 *   <QrCode value="MECARD:N:Doe,John;TEL:+15551234567;EMAIL:john@example.com;;" />
 *   <QrCode value="https://sproux.com" size={200} logo={false} />
 *   <QrCode value="..." logo={<img src="/custom-logo.png" alt="" />} />
 */

type QrCodeProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Required. The text/URL to encode in the QR code. */
  value: string
  /** Total container size in pixels. Default 272 (Figma). Min 80 recommended. */
  size?: number
  /** Show the SprouX center logo overlay. Pass `false` to hide, or a ReactNode for a custom logo. Default `true`. */
  logo?: boolean | React.ReactNode
  /** Foreground color of the QR pattern. Default `#000000`. */
  fgColor?: string
  /** Background color of the container. Default `#FFFFFF`. */
  bgColor?: string
  /**
   * QR error-correction level. Default `H` (30%) — recommended for logo overlay.
   * Lower values produce simpler patterns but cannot safely host a center logo.
   */
  level?: "L" | "M" | "Q" | "H"
  /** Accessible label describing what the QR code points to. */
  alt?: string
}

function QrCode({
  value,
  size = 272,
  logo = true,
  fgColor = "#000000",
  bgColor = "#FFFFFF",
  level = "H",
  alt = "QR code",
  className,
  style,
  ...props
}: QrCodeProps) {
  const [svgDataUrl, setSvgDataUrl] = React.useState<string>("")

  React.useEffect(() => {
    let cancelled = false
    QRCode.toString(value, {
      type: "svg",
      errorCorrectionLevel: level,
      margin: 0,
      color: { dark: fgColor, light: bgColor },
    })
      .then((svg) => {
        if (cancelled) return
        // Inline the SVG as a data URL so it sizes via CSS without extra DOM
        const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
        setSvgDataUrl(dataUrl)
      })
      .catch(() => {
        if (!cancelled) setSvgDataUrl("")
      })
    return () => {
      cancelled = true
    }
  }, [value, fgColor, bgColor, level])

  // Figma proportions: padding 16/272 ≈ 5.88%, logo 60/272 ≈ 22%
  // (Logo container is white div; inner SprouX mark 40/60 ≈ 67% of the white square)
  const padding = Math.round((16 / 272) * size)
  const qrInnerSize = size - padding * 2
  const logoBoxSize = Math.round((60 / 272) * size)
  const logoMarkSize = Math.round((40 / 272) * size)

  return (
    <div
      data-slot="qr-code"
      role="img"
      aria-label={alt}
      // Figma: rounded-lg (8px), border 1px border-border, bg white (default)
      className={cn(
        "relative inline-flex items-center justify-center shrink-0 rounded-lg border border-border",
        className,
      )}
      style={{
        width: size,
        height: size,
        padding,
        backgroundColor: bgColor,
        ...style,
      }}
      {...props}
    >
      {/* QR pattern (SVG generated client-side) */}
      {svgDataUrl && (
        <img
          src={svgDataUrl}
          alt=""
          aria-hidden="true"
          className="block"
          style={{ width: qrInnerSize, height: qrInnerSize }}
        />
      )}

      {/* Center logo overlay (Figma: 60×60 white div + 40×40 SprouX mark) */}
      {logo && (
        <div
          className="absolute inset-0 m-auto flex items-center justify-center"
          style={{
            width: logoBoxSize,
            height: logoBoxSize,
            backgroundColor: bgColor,
          }}
        >
          {logo === true ? (
            <img
              src={sproux}
              alt=""
              aria-hidden="true"
              className="block"
              style={{ width: logoMarkSize, height: logoMarkSize }}
            />
          ) : (
            logo
          )}
        </div>
      )}
    </div>
  )
}

export { QrCode, type QrCodeProps }
