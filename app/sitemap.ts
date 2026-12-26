import type { MetadataRoute } from "next"
import { sitePages } from "@/lib/catalog"
import { siteOrigin } from "@/lib/metadata"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await siteOrigin()
  return sitePages.map(({ href }) => ({ url: origin + href }))
}
