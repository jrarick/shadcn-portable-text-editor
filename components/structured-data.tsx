import { socialImage } from "@/lib/brand"
import {
  blockPages,
  docPages,
  libraries,
  markdownPath,
  pageTitle,
  siteName,
  type SitePage,
} from "@/lib/catalog"
import { siteOrigin } from "@/lib/metadata"

export async function StructuredData({ page }: { page: SitePage }) {
  const origin = await siteOrigin()
  const home = page.href === "/"
  const parts =
    page.href === "/blocks"
      ? blockPages.map(({ title, href }) => ({
          "@type": "TechArticle",
          name: title,
          url: origin + href,
        }))
      : page.href === "/docs/components"
        ? docPages
            .filter((entry) => entry.href.startsWith("/docs/components/"))
            .map((entry) => ({
              "@type": "TechArticle",
              name: pageTitle(entry),
              url: origin + entry.href,
            }))
        : undefined
  const data = {
    "@context": "https://schema.org",
    "@type": home ? "WebSite" : parts ? "CollectionPage" : "TechArticle",
    name: pageTitle(page),
    description: page.description,
    url: origin + page.href,
    image: origin + socialImage.url,
    inLanguage: "en",
    isPartOf: home
      ? undefined
      : { "@type": "WebSite", name: siteName, url: origin + "/" },
    hasPart: parts,
    encoding: libraries.map(({ label, value }) => ({
      "@type": "MediaObject",
      name: label,
      encodingFormat: "text/markdown",
      contentUrl: origin + markdownPath(page.href, value),
    })),
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  )
}
