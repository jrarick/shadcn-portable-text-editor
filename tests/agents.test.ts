import { describe, expect, it, vi } from "vitest"
import { libraries, libraryQuery, markdownPath, sitePages } from "@/lib/catalog"
import { fullMarkdown, llmsIndex, markdownPage } from "@/lib/markdown"
import { wantsMarkdown } from "@/lib/negotiate"
import { configuredOrigin } from "@/lib/origin.mjs"
import { items } from "../registry.json"

const origin = "https://docs.example.org"

describe("agent documentation", () => {
  for (const { value, label } of libraries) {
    it(`indexes and renders every page for ${label} from the site content`, async () => {
      const index = llmsIndex(origin, value)
      const all = await fullMarkdown(origin, value)
      expect(index).toMatch(/^# Portable Text for shadcn\/ui\n\n> /)
      expect(index).toContain(origin + "/llms-full.txt" + libraryQuery(value))
      expect(all.match(/^# /gm)).toHaveLength(sitePages.length)
      expect(all).not.toMatch(
        /preview-ui|\/registry\/generated|undefined\/r\/|\[object Object\]|\{base\}/,
      )
      expect(all).toContain(`@/components/portable-text/${value}/links`)
      expect(all).toContain(
        `/docs/components/editor.md${libraryQuery(value)}#api-reference`,
      )
      expect(all).toContain(`/blocks/floating-editor.md${libraryQuery(value)}`)
      expect(all).toContain("## Keyboard")
      expect(all).toContain("| Prop | Type | Behavior |")
      expect(all).toContain(`@pte/simple-editor-${value}`)
      const articles = new Map<string, string>()
      for (const page of sitePages) {
        const path = markdownPath(page.href, value)
        const text = await markdownPage(page, origin, value)
        articles.set(path, text)
        expect(index).toContain("](" + origin + path + ")")
        expect(text).toContain("> " + page.description)
        expect(text).toContain("Examples use " + label)
        expect((text.match(/^```/gm)?.length ?? 0) % 2, path).toBe(0)
        expect(all).toContain(text)
      }
      for (const [, href] of all.matchAll(
        /\]\((https?:\/\/[^)]+\.md[^)]*#[^)]+)\)/g,
      )) {
        const url = new URL(href)
        if (url.origin !== origin) continue
        const text = articles.get(url.pathname + url.search)
        const headings = [...(text ?? "").matchAll(/^## (.+)$/gm)].map(
          ([, title]) => title.toLowerCase().replaceAll(" ", "-"),
        )
        expect(headings, href).toContain(url.hash.slice(1))
      }
      for (const item of items) {
        const library = item.meta.primitiveLibrary
        const include = !library || library === value
        const url = origin + "/r/" + item.name + ".json"
        expect(index.includes(url)).toBe(include)
        expect(all.includes(url)).toBe(include)
        if (!include) continue
        const [path, hash] = item.meta.documentation.split("#")
        const page = sitePages.find(
          (p) => markdownPath(p.href, library ? value : "base") === path,
        )
        expect(page, item.name).toBeDefined()
        if (hash) {
          const title = item.title.split(" (")[0]
          expect(hash).toBe(title.toLowerCase().replaceAll(" ", "-"))
          expect(articles.get(path)).toContain("## " + title + "\n")
        }
      }
    })
  }
})

describe("content negotiation", () => {
  it.each([
    null,
    "*/*",
    "text/*",
    "text/html, */*",
    "text/markdown;q=0",
    "text/markdown;q=oops",
    "text/markdown;q=0.2, text/html;q=0.5",
    "text/markdown-extra",
  ])("keeps HTML for %s", (accept) => {
    expect(wantsMarkdown(accept)).toBe(false)
  })
  it.each([
    "text/markdown",
    "text/markdown; charset=utf-8",
    "text/html;q=0.8, TEXT/MARKDOWN; q=1",
    "text/markdown, */*",
  ])("serves Markdown for %s", (accept) => {
    expect(wantsMarkdown(accept)).toBe(true)
  })
})

describe("published URLs", () => {
  it("uses an explicit origin before the deployment host, with no credentials or paths", () => {
    try {
      vi.stubEnv("REGISTRY_ORIGIN", "")
      vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "")
      expect(configuredOrigin()).toBeUndefined()
      vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "site.example.org")
      expect(configuredOrigin()).toBe("https://site.example.org")
      vi.stubEnv("REGISTRY_ORIGIN", origin + "/")
      expect(configuredOrigin()).toBe(origin)
      for (const invalid of [
        origin + "/path",
        "https://person@example.org",
        "ftp://example.org",
        origin + "?query=1",
        origin + "#section",
      ]) {
        vi.stubEnv("REGISTRY_ORIGIN", invalid)
        expect(() => configuredOrigin()).toThrow()
      }
    } finally {
      vi.unstubAllEnvs()
    }
  })
})
