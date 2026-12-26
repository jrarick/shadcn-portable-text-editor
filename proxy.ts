import { NextResponse, type NextRequest } from "next/server"
import { markdownPath, sitePages } from "./lib/catalog"
import { wantsMarkdown } from "./lib/negotiate"

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const page = sitePages.find((entry) => entry.href === pathname)
  const explicit =
    pathname.endsWith(".md") ||
    pathname === "/llms.txt" ||
    pathname === "/llms-full.txt"
  if (!page && !explicit) return NextResponse.next()

  const resource = explicit ? pathname : markdownPath(pathname)
  const negotiate =
    !request.headers.has("rsc") && wantsMarkdown(request.headers.get("accept"))
  if (explicit || negotiate) {
    const url = new URL(request.url)
    url.pathname = "/markdown" + resource
    return NextResponse.rewrite(url)
  }

  const response = NextResponse.next()
  // Next.js can replace Vary on prerendered HTML. Revalidate the cached
  // representation before reusing it for a different Accept header.
  if (!request.headers.has("rsc"))
    response.headers.set("Cache-Control", "no-cache")
  response.headers.append("Vary", "Accept")
  response.headers.append(
    "Link",
    `<${resource}>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"`,
  )
  return response
}

export const config = {
  matcher: [
    "/",
    "/index.md",
    "/docs",
    "/docs.md",
    "/docs/:path*",
    "/blocks/:path*",
    "/blocks.md",
    "/llms.txt",
    "/llms-full.txt",
  ],
}
