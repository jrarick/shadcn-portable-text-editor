import type { Metadata } from "next"
import { headers } from "next/headers"
import { configuredOrigin } from "./origin.mjs"
import { socialImage } from "./brand"
import { markdownPath, pageTitle, siteName, type SitePage } from "./catalog"

export async function siteOrigin() {
  const configured = configuredOrigin()
  if (configured) return configured
  // Local and self-hosted previews can run on any port. Never embed arbitrary
  // request header text in an install command.
  const request = await headers()
  const host = request.get("host")
  if (!host || !/^(?:[a-z0-9.-]+|\[[a-f0-9:]+\])(?::\d{1,5})?$/i.test(host))
    throw new Error("Set REGISTRY_ORIGIN or provide a valid Host header.")
  const local = /^(localhost|127\.[0-9.]+|\[::1\])(:|$)/i.test(host)
  const protocol =
    request.get("x-forwarded-proto") === "https" || !local ? "https" : "http"
  return new URL(`${protocol}://${host}`).origin
}

export function pageMetadata(page: SitePage): Metadata {
  const { href, description } = page
  const title = pageTitle(page)
  const socialTitle = href === "/" ? title : `${title} – ${siteName}`
  return {
    title: href === "/" ? { absolute: siteName } : title,
    description,
    robots: { index: true, follow: true, "max-image-preview": "large" },
    alternates: {
      canonical: href,
      types: { "text/markdown": markdownPath(href) },
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName,
      title: socialTitle,
      description,
      url: href,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [socialImage],
    },
  }
}
