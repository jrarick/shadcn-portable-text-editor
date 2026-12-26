import Link from "next/link"
import { logoPath } from "@/lib/brand"

export function SiteLogo() {
  return (
    <Link
      href="/"
      aria-label="Portable Text home"
      className="flex shrink-0 items-center gap-2 rounded-md text-base font-semibold tracking-tight"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-6"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={logoPath} />
      </svg>
      <span className="hidden sm:inline">Portable Text</span>
    </Link>
  )
}
