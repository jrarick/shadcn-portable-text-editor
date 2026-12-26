import type { NextRequest } from "next/server"
import { libraries, libraryQuery, markdownPath, sitePages } from "@/lib/catalog"
import { fullMarkdown, llmsIndex, markdownPage } from "@/lib/markdown"
import { siteOrigin } from "@/lib/metadata"

export async function GET(
  request: NextRequest,
  context: RouteContext<"/markdown/[...path]">,
) {
  const { path } = await context.params
  const name = "/" + path.join("/")
  const index = name === "/llms.txt"
  const full = name === "/llms-full.txt"
  const page = sitePages.find((entry) => markdownPath(entry.href) === name)
  if (!page && !index && !full)
    return new Response("Page not found.\n", { status: 404 })
  const selection = request.nextUrl.searchParams.get("library") ?? "base"
  const library = libraries.find((entry) => entry.value === selection)?.value
  if (!library)
    return new Response(
      "Choose library=base, library=radix, or library=react-aria.\n",
      { status: 400 },
    )
  const origin = await siteOrigin()
  const location = origin + name + libraryQuery(library)
  const guide = origin + "/llms.txt" + libraryQuery(library)
  const content = page
    ? await markdownPage(page, origin, library)
    : index
      ? llmsIndex(origin, library)
      : await fullMarkdown(origin, library)
  return new Response(content, {
    headers: {
      "Content-Type":
        (page ? "text/markdown" : "text/plain") + "; charset=utf-8",
      "Content-Location": location,
      Link: `<${page ? origin + page.href : location}>; rel="canonical", <${index ? origin + "/r/registry.json" : guide}>; rel="describedby"`,
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Expose-Headers": "Content-Location, Link",
      Vary: "Accept",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
