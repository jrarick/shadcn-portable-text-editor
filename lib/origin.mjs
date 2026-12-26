/** One published origin for the registry, Markdown, and page metadata. */
export function configuredOrigin() {
  const origin =
    process.env.REGISTRY_ORIGIN ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
      `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  if (!origin) return
  const url = new URL(origin)
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "Set REGISTRY_ORIGIN to an HTTP(S) origin without a path or credentials.",
    )
  }
  return url.origin
}
