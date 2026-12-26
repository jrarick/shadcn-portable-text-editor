import { ImageResponse } from "next/og"
import { logoPath } from "@/lib/brand"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    <svg width="180" height="180" viewBox="0 0 180 180">
      <rect width="180" height="180" fill="#101010" />
      <path transform="translate(35 34) scale(4.8)" d={logoPath} fill="white" />
    </svg>,
    size,
  )
}
